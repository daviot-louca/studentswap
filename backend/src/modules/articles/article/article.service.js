import { Op } from "sequelize";

import sequelize from "../../../config/database.js";

import Article from "../../../models/Article.js";
import ArticlePhoto from "../../../models/ArticlePhoto.js";
import Favorite from "../../../models/Favorite.js";
import Report from "../../../models/Report.js";
import PropositionTroc from "../../../models/PropositionTroc.js";
import Messages from "../../../models/Messages.js";
import User from "../../../models/User.js";
import UserPhoto from "../../../models/UserPhoto.js";
import Ville from "../../../models/Ville.js";
import Region from "../../../models/Region.js";
import SubCategory from "../../../models/SubCategory.js";
import Category from "../../../models/Category.js";
import EtatArticle from "../../../models/EtatArticle.js";

import {
  TypeAnnonce,
  SouhaitEchange,
  Notation,
  Notification,
  Abonnement,
  Conversation,
  ConversationParticipant,
  RendezVous,
} from "../../../models/index.js";

import Tag from "../../../models/Tag.js";
import ArticlesVus from "../../../models/ArticlesVus.js";
import { notifyUsers } from "../../aboutUsers/notifications/notifications.service.js";

import {
  getPagination,
  getPaginationResult,
} from "../../../utils/pagination.utils.js";

import { trackEvent } from "../../analytics/analytics.service.js";
import { ANALYTICS_EVENTS } from "../../analytics/analytics.events.js";
import { blockedUsersSql } from "../../aboutUsers/blocages/blocages.service.js";

/*
 * Include commun pour récupérer les photos d'un article.
 */
const articlePhotosInclude = {
  model: ArticlePhoto,
  as: "photos",
  required: false,
  attributes: ["Id_photosArticle", "url", "ordre"],
};

/*
 * Include commun pour récupérer les souhaits d'échange.
 */
const souhaitsEchangeInclude = {
  model: SouhaitEchange,
  as: "souhaitsEchange",
  required: false,
  attributes: [
    "Id_souhaitEchange",
    "Id_articles",
    "texte",
    "ordre",
    "created_at",
    "updated_at",
  ],
  separate: true,
  order: [
    ["ordre", "ASC"],
    ["created_at", "ASC"],
  ],
};

/*
 * Déterminer automatiquement la sous-catégorie
 * grâce aux tags présents dans le titre et la description.
 *
 * Les tags sont gardés en mémoire (rechargés toutes les minutes).
 * Un tag compte seulement s'il apparaît en mots entiers, sans tenir
 * compte des accents ni du pluriel. Son poids augmente de 0,5 par mot
 * supplémentaire et baisse s'il est partagé par plusieurs sous-catégories.
 * Titre : 5 x poids, description : 2 x poids.
 */
const TAG_INDEX_TTL = 60 * 1000;

let tagIndex = null;

// "Chaises en Bois !" -> " chaise en boi "
const normalizeForDetection = (value = "") =>
  ` ${value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((word) => (word.length > 3 ? word.replace(/[sx]$/, "") : word))
    .join(" ")} `;

const getTagIndex = async () => {
  if (tagIndex && Date.now() - tagIndex.builtAt < TAG_INDEX_TTL) {
    return tagIndex.entries;
  }

  const [tags, subCategories] = await Promise.all([
    Tag.findAll({ attributes: ["nom", "Id_subCategories"], raw: true }),
    SubCategory.findAll({ attributes: ["nom", "Id_subCategories"], raw: true }),
  ]);

  // Le nom de la sous-catégorie compte comme un tag
  const subsByText = new Map();

  for (const item of [...tags, ...subCategories]) {
    const text = normalizeForDetection(item.nom);

    if (!text.trim() || !item.Id_subCategories) {
      continue;
    }

    if (!subsByText.has(text)) {
      subsByText.set(text, new Set());
    }

    subsByText.get(text).add(item.Id_subCategories);
  }

  const entries = [];

  for (const [text, subIds] of subsByText) {
    const words = text.trim().split(" ").length;
    const weight = (1 + (words - 1) * 0.5) / subIds.size;

    for (const subId of subIds) {
      entries.push({ text, subId, weight });
    }
  }

  tagIndex = { builtAt: Date.now(), entries };

  return entries;
};

export const detectSubCategoryByTags = async (titre = "", description = "") => {
  const entries = await getTagIndex();

  const titreText = normalizeForDetection(titre);
  const descriptionText = normalizeForDetection(description);

  const scores = {};

  for (const { text, subId, weight } of entries) {
    let score = 0;

    if (titreText.includes(text)) {
      score += 5 * weight;
    }

    if (descriptionText.includes(text)) {
      score += 2 * weight;
    }

    if (score > 0) {
      scores[subId] = (scores[subId] || 0) + score;
    }
  }

  const [best] = Object.entries(scores).sort(
    ([, scoreA], [, scoreB]) => scoreB - scoreA,
  );

  return best ? best[0] : null;
};

/*
 * Proposer une sous-catégorie (et sa catégorie) pendant
 * la saisie d'un article, à partir du titre et de la description.
 */
export const detectSubCategoryService = async (titre = "", description = "") => {
  const subCategoryId = await detectSubCategoryByTags(
    String(titre).slice(0, 150),
    String(description).slice(0, 1000),
  );

  if (!subCategoryId) {
    return null;
  }

  const subCategory = await SubCategory.findByPk(subCategoryId, {
    attributes: ["Id_subCategories", "nom", "Id_categories"],
  });

  return subCategory
    ? {
        Id_subCategories: subCategory.Id_subCategories,
        Id_categories: subCategory.Id_categories,
        nom: subCategory.nom,
      }
    : null;
};

/*
 * Récupérer les articles publics.
 */
export const getArticlesService = async (query = {}, userId = null) => {
  try {
    const {
      search,
      Id_categories,
      Id_subCategories,
      Id_etatArticle,
      Id_typeAnnonce,
      Id_villes,
      region,
      page,
      limit,
    } = query;

    // Article vendu : plus montré aux autres utilisateurs
    const where = {
      est_vendu: false,
    };

    if (userId) {
      where.Id_users = {
        [Op.ne]: userId,
        [Op.notIn]: blockedUsersSql(userId),
      };
    }

    if (search) {
      where[Op.or] = [
        {
          titre: {
            [Op.iLike]: `%${search}%`,
          },
        },
        {
          description: {
            [Op.iLike]: `%${search}%`,
          },
        },
      ];
    }

    if (Id_subCategories) {
      where.Id_subCategories = Id_subCategories;
    }

    if (Id_etatArticle) {
      where.Id_etatArticle = Id_etatArticle;
    }

    if (Id_typeAnnonce) {
      where.Id_typeAnnonce = Id_typeAnnonce;
    }

    const {
      page: pageNumber,
      limit: limitNumber,
      offset,
    } = getPagination(page, limit);

    const userWhere = {};

    if (Id_villes) {
      userWhere.Id_villes = Id_villes;
    }

    const regionInclude = {
      model: Region,
      as: "region",
      attributes: ["Id_regions", "nom"],
      required: Boolean(region),
    };

    if (region) {
      regionInclude.where = {
        nom: {
          [Op.iLike]: `%${region}%`,
        },
      };
    }

    const result = await Article.findAndCountAll({
      where,
      limit: limitNumber,
      offset,
      distinct: true,
      order: [["created_at", "DESC"]],

      include: [
        {
          model: User,
          as: "user",
          attributes: ["Id_users", "pseudo", "prenom", "nom"],

          where: Object.keys(userWhere).length > 0 ? userWhere : undefined,

          include: [
            {
              model: UserPhoto,
              as: "photos",
              attributes: ["Id_usersPhotos", "photo"],
              required: false,
            },
            {
              model: Ville,
              as: "ville",
              attributes: ["Id_villes", "nom"],
              required: Boolean(region),
              include: [regionInclude],
            },
          ],
        },

        {
          model: SubCategory,
          as: "subCategory",
          attributes: ["Id_subCategories", "nom"],
          required: Boolean(Id_categories || Id_subCategories),

          ...(Id_subCategories
            ? {
              where: {
                Id_subCategories,
              },
            }
            : {}),

          include: [
            {
              model: Category,
              as: "category",
              attributes: ["Id_categories", "nom"],
              required: Boolean(Id_categories),

              ...(Id_categories
                ? {
                  where: {
                    Id_categories,
                  },
                }
                : {}),
            },
          ],
        },

        {
          model: EtatArticle,
          as: "etat",
          attributes: ["Id_etatArticle", "nom"],
        },

        {
          model: TypeAnnonce,
          as: "typeAnnonce",
          attributes: ["Id_typeAnnonce", "nom", "actif"],
        },

        souhaitsEchangeInclude,
        articlePhotosInclude,
      ],
    });

    return getPaginationResult({
      rows: result.rows,
      count: result.count,
      page: pageNumber,
      limit: limitNumber,
    });
  } catch (error) {
    console.error("Erreur récupération articles :", error);

    throw error;
  }
};

/*
 * Récupérer un article par son ID.
 *
 * userId est optionnel afin de pouvoir
 * enregistrer ARTICLE_VIEWED lorsque
 * l'utilisateur est connecté.
 */
export const getArticleByIdService = async (id, userId = null) => {
  try {
    const article = await Article.findByPk(id, {
      include: [
        {
          model: User,
          as: "user",
          attributes: ["Id_users", "pseudo", "prenom", "nom"],

          include: [
            {
              model: UserPhoto,
              as: "photos",
              attributes: ["Id_usersPhotos", "photo"],
              required: false,
            },
            {
              model: Notation,
              as: "notations",
              attributes: [
                "Id_notation",
                "note",
                "commentaire",
                "Id_user_notateur",
                "created_at",
              ],
              required: false,

              include: [
                {
                  model: User,
                  as: "notateur",
                  attributes: ["Id_users", "pseudo", "prenom", "nom"],
                  required: false,
                },
              ],
            },
            {
              model: Ville,
              as: "ville",
              attributes: ["Id_villes", "nom"],

              include: [
                {
                  model: Region,
                  as: "region",
                  attributes: ["Id_regions", "nom"],
                },
              ],
            },
          ],
        },

        {
          model: SubCategory,
          as: "subCategory",
          attributes: ["Id_subCategories", "nom"],

          include: [
            {
              model: Category,
              as: "category",
              attributes: ["Id_categories", "nom"],
            },
          ],
        },

        {
          model: EtatArticle,
          as: "etat",
          attributes: ["Id_etatArticle", "nom"],
        },

        {
          model: TypeAnnonce,
          as: "typeAnnonce",
          attributes: ["Id_typeAnnonce", "nom", "actif"],
        },

        souhaitsEchangeInclude,
        articlePhotosInclude,
      ],
    });

    if (!article) {
      const error = new Error("Article introuvable");

      error.statusCode = 404;

      throw error;
    }

    /*
     * Une consultation est intéressante
     * uniquement lorsqu'elle vient d'un
     * utilisateur connecté qui n'est pas
     * le propriétaire de l'annonce.
     *
     * L'échec Analytics ne doit jamais
     * empêcher l'affichage de l'article.
     */
    if (userId && article.Id_users !== userId) {
      try {
        await trackEvent({
          event: ANALYTICS_EVENTS.ARTICLE_VIEWED,
          userId,
          articleId: article.Id_articles,
        });
      } catch (analyticsError) {
        console.error(
          "Erreur analytics consultation article :",
          analyticsError,
        );
      }
    }

    return article;
  } catch (error) {
    console.error("Erreur récupération article :", error);

    throw error;
  }
};

/*
 * Récupérer les articles de l'utilisateur connecté.
 */
export const getMyArticlesService = async (id) => {
  try {
    const articles = await Article.findAll({
      where: {
        Id_users: id,
      },

      include: [
        {
          model: SubCategory,
          as: "subCategory",
          attributes: ["Id_subCategories", "nom"],

          include: [
            {
              model: Category,
              as: "category",
              attributes: ["Id_categories", "nom"],
            },
          ],
        },

        {
          model: EtatArticle,
          as: "etat",
          attributes: ["Id_etatArticle", "nom"],
        },

        {
          model: TypeAnnonce,
          as: "typeAnnonce",
          attributes: ["Id_typeAnnonce", "nom", "actif"],
        },

        souhaitsEchangeInclude,
        articlePhotosInclude,
      ],

      order: [["created_at", "DESC"]],
    });

    return articles;
  } catch (error) {
    console.error("Erreur récupération de mes articles :", error);

    throw error;
  }
};

/*
 * Créer un article.
 */
export const createArticleService = async ({
  titre,
  description,
  prix,
  Id_subCategories,
  Id_etatArticle,
  Id_typeAnnonce,
  souhaitsEchange,
  Id_users,
}) => {
  try {
    const user = await User.findByPk(Id_users);

    if (!user) {
      const error = new Error("Utilisateur introuvable");

      error.statusCode = 404;

      throw error;
    }

    let subCategoryId = Id_subCategories;

    if (!subCategoryId) {
      subCategoryId = await detectSubCategoryByTags(titre, description);

      if (!subCategoryId) {
        const error = new Error(
          "Aucune sous-catégorie n'a pu être déterminée automatiquement. Veuillez sélectionner une sous-catégorie manuellement.",
        );

        error.statusCode = 400;

        throw error;
      }
    }

    const subCategory = await SubCategory.findByPk(subCategoryId);

    if (!subCategory) {
      const error = new Error("Sous-catégorie introuvable");

      error.statusCode = 404;

      throw error;
    }

    const etatArticle = await EtatArticle.findByPk(Id_etatArticle);

    if (!etatArticle) {
      const error = new Error("État d'article introuvable");

      error.statusCode = 404;

      throw error;
    }

    const typeAnnonce = await TypeAnnonce.findOne({
      where: {
        Id_typeAnnonce,
        actif: true,
      },
    });

    if (!typeAnnonce) {
      const error = new Error("Type d'annonce introuvable ou inactif");

      error.statusCode = 404;

      throw error;
    }

    const typeAnnonceNom = typeAnnonce.nom?.trim().toLowerCase();

    const isExchange =
      typeAnnonceNom === "échange" || typeAnnonceNom === "echange";

    const souhaits = isExchange
      ? (souhaitsEchange || "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
      : [];

    const uniqueSouhaits = souhaits.filter(
      (item, index, array) =>
        array.findIndex(
          (value) => value.toLowerCase() === item.toLowerCase(),
        ) === index,
    );

    if (isExchange && uniqueSouhaits.length === 0) {
      const error = new Error(
        "Un article de type échange doit contenir au moins une possibilité d'échange.",
      );

      error.statusCode = 400;

      throw error;
    }

    const article = await Article.create({
      titre,
      description,
      prix,
      Id_subCategories: subCategoryId,
      Id_etatArticle,
      Id_typeAnnonce,
      Id_users,
      created_at: new Date(),
      updated_at: new Date(),
    });

    if (isExchange) {
      await SouhaitEchange.bulkCreate(
        uniqueSouhaits.map((texte, index) => ({
          Id_articles: article.Id_articles,
          texte,
          ordre: index,
          created_at: new Date(),
          updated_at: new Date(),
        })),
      );
    }

    /*
     * Notification des abonnés.
     */
    const abonnements = await Abonnement.findAll({
      where: {
        Id_user_suivi: Id_users,
      },
      attributes: ["Id_user_abonne"],
    });

    if (abonnements.length > 0) {
      await notifyUsers(
        abonnements.map((abonnement) => abonnement.Id_user_abonne),
        {
          type: "article",
          contenu: `${user.pseudo} a publié un nouvel article : ${article.titre}`,
          articleId: article.Id_articles,
        },
      );
    }

    /*
     * Analytics :
     * on enregistre la création
     * après que l'article existe réellement.
     *
     * Une erreur Analytics ne doit pas
     * faire échouer la création de l'annonce.
     */
    try {
      await trackEvent({
        event: ANALYTICS_EVENTS.ARTICLE_CREATED,
        userId: Id_users,
        articleId: article.Id_articles,
        metadata: {
          Id_subCategories: subCategoryId,
          Id_typeAnnonce,
          Id_etatArticle,
        },
      });
    } catch (analyticsError) {
      console.error("Erreur analytics création article :", analyticsError);
    }

    return getArticleByIdService(article.Id_articles);
  } catch (error) {
    console.error("Erreur création article :", error);

    throw error;
  }
};

/*
 * Modifier un article.
 */
export const updateArticleService = async (id, userId, data) => {
  try {
    const article = await Article.findByPk(id);

    if (!article) {
      const error = new Error("Article introuvable");

      error.statusCode = 404;

      throw error;
    }

    if (article.Id_users !== userId) {
      const error = new Error("Vous n'êtes pas propriétaire de cet article");

      error.statusCode = 403;

      throw error;
    }

    let subCategoryId = data.Id_subCategories;

    if (subCategoryId !== undefined) {
      const subCategory = await SubCategory.findByPk(subCategoryId);

      if (!subCategory) {
        const error = new Error("Sous-catégorie introuvable");

        error.statusCode = 404;

        throw error;
      }

      article.Id_subCategories = subCategoryId;
    }

    if (
      (data.titre !== undefined || data.description !== undefined) &&
      subCategoryId === undefined
    ) {
      const newTitre = data.titre !== undefined ? data.titre : article.titre;

      const newDescription =
        data.description !== undefined ? data.description : article.description;

      const detectedSubCategory = await detectSubCategoryByTags(
        newTitre,
        newDescription,
      );

      if (detectedSubCategory) {
        article.Id_subCategories = detectedSubCategory;
      }
    }

    if (data.Id_etatArticle !== undefined) {
      const etatArticle = await EtatArticle.findByPk(data.Id_etatArticle);

      if (!etatArticle) {
        const error = new Error("État d'article introuvable");

        error.statusCode = 404;

        throw error;
      }

      article.Id_etatArticle = data.Id_etatArticle;
    }

    if (data.Id_typeAnnonce !== undefined) {
      const typeAnnonce = await TypeAnnonce.findOne({
        where: {
          Id_typeAnnonce: data.Id_typeAnnonce,
          actif: true,
        },
      });

      if (!typeAnnonce) {
        const error = new Error("Type d'annonce introuvable ou inactif");

        error.statusCode = 404;

        throw error;
      }

      article.Id_typeAnnonce = data.Id_typeAnnonce;
    }

    if (data.titre !== undefined) {
      article.titre = data.titre;
    }

    if (data.description !== undefined) {
      article.description = data.description;
    }

    if (data.prix !== undefined) {
      article.prix = data.prix;
    }

    if (data.souhaitsEchange !== undefined) {
      const typeAnnonce = await TypeAnnonce.findByPk(article.Id_typeAnnonce);

      const typeAnnonceNom = typeAnnonce?.nom?.trim().toLowerCase();

      const isExchange =
        typeAnnonceNom === "échange" || typeAnnonceNom === "echange";

      const souhaits = (data.souhaitsEchange || "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      const uniqueSouhaits = souhaits.filter(
        (item, index, array) =>
          array.findIndex(
            (value) => value.toLowerCase() === item.toLowerCase(),
          ) === index,
      );

      if (isExchange && uniqueSouhaits.length === 0) {
        const error = new Error(
          "Un article de type échange doit contenir au moins une possibilité d'échange.",
        );

        error.statusCode = 400;

        throw error;
      }

      await SouhaitEchange.destroy({
        where: {
          Id_articles: id,
        },
      });

      if (isExchange) {
        await SouhaitEchange.bulkCreate(
          uniqueSouhaits.map((texte, index) => ({
            Id_articles: id,
            texte,
            ordre: index,
            created_at: new Date(),
            updated_at: new Date(),
          })),
        );
      }
    }

    await article.save();

    return getArticleByIdService(id);
  } catch (error) {
    console.error("Erreur modification article :", error);

    throw error;
  }
};

/*
 * Supprimer un article.
 */
export const deleteArticleService = async (id, userId) => {
  const transaction = await sequelize.transaction();
  try {
    /*
     * Récupérer l'article et verrouiller son enregistrement
     * pendant la transaction.
     */
    const article = await Article.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!article) {
      const error = new Error("Article introuvable");
      error.statusCode = 404;
      throw error;
    }
    /*
     * Vérifier que l'utilisateur est propriétaire.
     */
    if (article.Id_users !== userId) {
      const error = new Error(
        "Vous n'êtes pas propriétaire de cet article",
      );
      error.statusCode = 403;
      throw error;
    }
    /*
     * Supprimer les propositions de troc liées à l'article,
     * comme article demandé ou article proposé, ainsi que
     * leurs rendez-vous et messages.
     *
     * Les notations sont conservées (réputation des
     * utilisateurs) : on retire seulement leur lien.
     */
    const propositionIds = (
      await PropositionTroc.findAll({
        where: {
          [Op.or]: [
            { Id_articles: id },
            { Id_article_propose: id },
          ],
        },
        attributes: ["Id_propositions_troc"],
        transaction,
      })
    ).map((proposition) => proposition.Id_propositions_troc);

    if (propositionIds.length > 0) {
      await RendezVous.destroy({
        where: { Id_propositions_troc: propositionIds },
        transaction,
      });

      await Notation.update(
        { Id_propositions_troc: null },
        {
          where: { Id_propositions_troc: propositionIds },
          transaction,
        },
      );

      // Conversations touchées, pour nettoyer celles qui deviennent vides
      const conversationIds = [
        ...new Set(
          (
            await Messages.findAll({
              where: { Id_propositions_troc: propositionIds },
              attributes: ["Id_conversations"],
              transaction,
            })
          ).map((message) => message.Id_conversations),
        ),
      ];

      await Messages.destroy({
        where: { Id_propositions_troc: propositionIds },
        transaction,
      });

      await PropositionTroc.destroy({
        where: { Id_propositions_troc: propositionIds },
        transaction,
      });

      /*
       * Une conversation est partagée entre deux utilisateurs
       * pour tous leurs échanges : on la supprime seulement
       * s'il ne reste plus aucun message dedans.
       */
      for (const conversationId of conversationIds) {
        const remainingMessages = await Messages.count({
          where: { Id_conversations: conversationId },
          transaction,
        });

        if (remainingMessages === 0) {
          await ConversationParticipant.destroy({
            where: { Id_conversations: conversationId },
            transaction,
          });
          await Conversation.destroy({
            where: { Id_conversations: conversationId },
            transaction,
          });
        }
      }
    }
    /*
     * Conserver les signalements.
     *
     * On retire uniquement leur référence à l'article.
     * Le motif, la description, le statut et les utilisateurs
     * concernés restent enregistrés.
     */
    await Report.update(
      {
        Id_articles: null,
        updated_at: new Date(),
      },
      {
        where: {
          Id_articles: id,
        },
        transaction,
      },
    );
    /*
     * Supprimer les notifications directement liées
     * à l'annonce, si le modèle Notification possède
     * bien le champ Id_articles.
     */
    await Notification.destroy({
      where: {
        Id_articles: id,
      },
      transaction,
    });
    // Utilisateurs à prévenir après la suppression
    const favoriteUserIds = (
      await Favorite.findAll({
        where: { Id_articles: id },
        attributes: ["Id_users"],
        transaction,
      })
    ).map((favorite) => favorite.Id_users);

    /*
     * Supprimer les favoris de l'annonce.
     */
    await Favorite.destroy({
      where: {
        Id_articles: id,
      },
      transaction,
    });
    /*
     * Supprimer l'historique des swipes sur l'annonce.
     */
    await ArticlesVus.destroy({
      where: {
        Id_articles: id,
      },
      transaction,
    });
    /*
     * Supprimer les photos référencées en base.
     *
     * Attention : cela ne supprime pas nécessairement
     * les fichiers stockés sur le serveur ou dans le cloud.
     */
    await ArticlePhoto.destroy({
      where: {
        Id_articles: id,
      },
      transaction,
    });
    /*
     * Supprimer les souhaits d'échange.
     */
    await SouhaitEchange.destroy({
      where: {
        Id_articles: id,
      },
      transaction,
    });
    /*
     * Supprimer l'article.
     *
     * Si une autre contrainte de clé étrangère bloque
     * cette suppression, la transaction sera annulée.
     */
    await article.destroy({
      transaction,
    });
    /*
     * Valider toutes les opérations.
     */
    await transaction.commit();

    await notifyUsers(favoriteUserIds, {
      type: "favori",
      contenu: `« ${article.titre} », que tu avais en favori, a été supprimé par son propriétaire.`,
    });

    return {
      message:
        "Article supprimé avec succès. Les signalements sont conservés.",
    };
  } catch (error) {
    /*
     * Annuler les modifications si la transaction
     * n'a pas déjà été terminée.
     */
    if (!transaction.finished) {
      await transaction.rollback();
    }
    console.error("Erreur suppression article :", error);
    throw error;
  }
};

/*
 * Articles du swipe.
 */
const SWIPE_PAGE_SIZE = 30;

/*
 * Cache des cartes du swipe (détail d'un article : vendeur, ville,
 * catégorie, état, type, photos, souhaits d'échange), 30 s par article.
 * La grosse requête à jointures ne tourne que pour les articles absents
 * du cache. Le choix des articles à montrer (vendus, vus, filtres) reste
 * calculé en direct à chaque requête : seul le contenu d'une carte peut
 * avoir jusqu'à 30 s de retard après une modification.
 */
const SWIPE_CARD_TTL = 30 * 1000;
const SWIPE_CARD_CACHE_MAX = 2000;
const swipeCardCache = new Map();

const swipeCardIncludes = [
  {
    model: User,
    as: "user",
    attributes: ["Id_users", "pseudo", "prenom", "nom"],
    include: [
      {
        model: Ville,
        as: "ville",
        attributes: ["Id_villes", "nom"],
        include: [
          {
            model: Region,
            as: "region",
            attributes: ["Id_regions", "nom"],
          },
        ],
      },
    ],
  },
  {
    model: SubCategory,
    as: "subCategory",
    attributes: ["Id_subCategories", "nom"],
    include: [
      {
        model: Category,
        as: "category",
        attributes: ["Id_categories", "nom"],
      },
    ],
  },
  {
    model: EtatArticle,
    as: "etat",
    attributes: ["Id_etatArticle", "nom"],
  },
  {
    model: TypeAnnonce,
    as: "typeAnnonce",
    attributes: ["Id_typeAnnonce", "nom", "actif"],
  },
  souhaitsEchangeInclude,
  {
    ...articlePhotosInclude,
    // Requête séparée : évite de multiplier les lignes de la jointure
    separate: true,
    order: [["ordre", "ASC"]],
  },
];

const getSwipeCards = async (ids) => {
  const now = Date.now();
  const cards = new Map();
  const missingIds = [];

  for (const id of ids) {
    const cached = swipeCardCache.get(id);

    if (cached && cached.expiresAt > now) {
      cards.set(id, cached.card);
    } else {
      missingIds.push(id);
    }
  }

  if (missingIds.length) {
    const articles = await Article.findAll({
      where: {
        Id_articles: {
          [Op.in]: missingIds,
        },
      },
      include: swipeCardIncludes,
    });

    if (swipeCardCache.size > SWIPE_CARD_CACHE_MAX) {
      swipeCardCache.clear();
    }

    for (const article of articles) {
      const card = article.toJSON();

      cards.set(card.Id_articles, card);
      swipeCardCache.set(card.Id_articles, {
        card,
        expiresAt: now + SWIPE_CARD_TTL,
      });
    }
  }

  return cards;
};


/* ============================================================
   DISTANCE (recherche « autour de moi »)
   ============================================================ */

const EARTH_RADIUS_KM = 6371;
const MAX_RADIUS_KM = 200;

// Distance (km) entre un point et la position du vendeur d'un article
const distanceSql = (latitude, longitude, userColumn) => `(
  SELECT ${EARTH_RADIUS_KM} * 2 * ASIN(SQRT(
    POWER(SIN(RADIANS(u."latitude" - ${Number(latitude)}) / 2), 2)
    + COS(RADIANS(${Number(latitude)})) * COS(RADIANS(u."latitude"))
    * POWER(SIN(RADIANS(u."longitude" - ${Number(longitude)}) / 2), 2)
  ))
  FROM "users" u
  WHERE u."Id_users" = ${userColumn}
    AND u."latitude" IS NOT NULL
    AND u."longitude" IS NOT NULL
)`;

const parseCoordinate = (value, max) => {
  const number = Number(value);

  return value !== undefined && value !== "" && Number.isFinite(number) && Math.abs(number) <= max
    ? number
    : null;
};

/*
 * Point de départ : position envoyée par le navigateur (visiteur)
 * sinon position enregistrée sur le profil.
 */
const getSearchOrigin = async (userId, query) => {
  const latitude = parseCoordinate(query.lat, 90);
  const longitude = parseCoordinate(query.lng, 180);

  if (latitude !== null && longitude !== null) {
    return { latitude, longitude };
  }

  if (!userId) {
    return null;
  }

  const user = await User.unscoped().findByPk(userId, {
    attributes: ["latitude", "longitude"],
    raw: true,
  });

  return user?.latitude != null && user?.longitude != null
    ? { latitude: user.latitude, longitude: user.longitude }
    : null;
};

// Distance arrondie : jamais assez précise pour situer le domicile
const roundDistance = (km) => {
  if (km == null) {
    return null;
  }

  return km < 1 ? 1 : Math.round(km);
};

export const getSwipeArticlesService = async (userId, query = {}) => {
  try {
    // includeSeen=true : bouton "recharger", on réaffiche
    // aussi les articles déjà vus
    const includeSeen = query.includeSeen === "true";

    const {
      search,
      Id_categories,
      Id_subCategories,
      Id_etatArticle,
      Id_typeAnnonce,
      Id_villes,
      region,
    } = query;

    const where = {
      // Article vendu : plus montré aux autres utilisateurs
      est_vendu: false,
    };

    // Connecté : on ne montre pas ses propres articles
    // (userId vide = visiteur sans compte)
    if (userId) {
      where.Id_users = {
        [Op.ne]: userId,
        [Op.notIn]: blockedUsersSql(userId),
      };
    }

    if (search) {
      where[Op.or] = [
        {
          titre: {
            [Op.iLike]: `%${search}%`,
          },
        },
        {
          description: {
            [Op.iLike]: `%${search}%`,
          },
        },
      ];
    }

    if (Id_subCategories) {
      where.Id_subCategories = Id_subCategories;
    }

    if (Id_etatArticle) {
      where.Id_etatArticle = Id_etatArticle;
    }

    if (Id_typeAnnonce) {
      where.Id_typeAnnonce = Id_typeAnnonce;
    }

    // Articles déjà vus exclus directement en SQL (sous-requête),
    // sans charger leur liste dans Node
    if (!includeSeen && userId) {
      where.Id_articles = {
        [Op.notIn]: sequelize.literal(
          `(SELECT "Id_articles" FROM "articles_vus" WHERE "Id_users" = ${sequelize.escape(userId)})`,
        ),
      };
    }

    // Jointures seulement si un filtre en a besoin
    const filterIncludes = [];

    if (Id_villes || region) {
      filterIncludes.push({
        model: User,
        as: "user",
        attributes: [],
        required: true,
        where: Id_villes ? { Id_villes } : undefined,
        include: region
          ? [
            {
              model: Ville,
              as: "ville",
              attributes: [],
              required: true,
              include: [
                {
                  model: Region,
                  as: "region",
                  attributes: [],
                  required: true,
                  where: {
                    nom: {
                      [Op.iLike]: `%${region}%`,
                    },
                  },
                },
              ],
            },
          ]
          : [],
      });
    }

    if (Id_categories) {
      filterIncludes.push({
        model: SubCategory,
        as: "subCategory",
        attributes: [],
        required: true,
        include: [
          {
            model: Category,
            as: "category",
            attributes: [],
            required: true,
            where: {
              Id_categories,
            },
          },
        ],
      });
    }

    /*
     * Pagination : 30 articles par chargement. Les articles déjà vus
     * sont exclus, donc le chargement suivant donne naturellement la
     * suite ; offset ne sert qu'en mode includeSeen.
     */
    const limit = Math.min(Math.max(Number(query.limit) || SWIPE_PAGE_SIZE, 1), 50);
    // Visiteur : rien n'est marqué vu, la suite se demande avec un décalage
    const offset =
      includeSeen || !userId ? Math.max(Number(query.offset) || 0, 0) : 0;

    // Autour de moi : rayon en km autour de la position de recherche
    const origin = await getSearchOrigin(userId, query);
    const radius = Math.min(Number(query.rayon) || 0, MAX_RADIUS_KM);
    const nearby = Boolean(origin && radius > 0);

    if (Number(query.rayon) > 0 && !origin) {
      const error = new Error("Active ta localisation pour chercher autour de toi.");
      error.statusCode = 400;
      throw error;
    }

    const articleDistance = origin
      ? distanceSql(origin.latitude, origin.longitude, '"Article"."Id_users"')
      : null;

    if (nearby) {
      where[Op.and] = [
        ...(where[Op.and] || []),
        sequelize.literal(`${articleDistance} <= ${radius}`),
      ];
    }

    const pageRows = await Article.findAll({
      where,
      attributes: ["Id_articles"],
      include: filterIncludes,
      order: nearby
        ? [[sequelize.literal(articleDistance), "ASC"], ["created_at", "DESC"]]
        : [["created_at", "DESC"]],
      limit,
      offset,
      subQuery: false,
      raw: true,
    });

    const pageIds = [...new Set(pageRows.map((row) => row.Id_articles))];

    if (!pageIds.length) {
      return [];
    }

    const [cards, favorites] = await Promise.all([
      getSwipeCards(pageIds),

      // Favori indiqué directement dans la réponse : le front n'a plus
      // besoin d'une requête par carte pour le savoir
      !userId ? [] : Favorite.findAll({
        where: {
          Id_users: userId,
          Id_articles: {
            [Op.in]: pageIds,
          },
        },
        attributes: ["Id_articles"],
        raw: true,
      }),
    ]);

    const favoriteIds = new Set(
      favorites.map((favorite) => favorite.Id_articles),
    );

    // Distance de chaque article, si on connaît la position de recherche
    const distances = new Map();

    if (origin) {
      const rows = await Article.findAll({
        where: { Id_articles: { [Op.in]: pageIds } },
        attributes: [
          "Id_articles",
          [sequelize.literal(articleDistance), "distance"],
        ],
        raw: true,
      });

      for (const row of rows) {
        distances.set(
          row.Id_articles,
          roundDistance(row.distance == null ? null : Number(row.distance)),
        );
      }
    }

    return pageIds
      .filter((id) => cards.has(id))
      .map((id) => ({
        ...cards.get(id),
        isFavorite: favoriteIds.has(id),
        distanceKm: distances.get(id) ?? null,
      }));
  } catch (error) {
    console.error("Erreur récupération articles pour le swipe :", error);

    throw error;
  }
};
