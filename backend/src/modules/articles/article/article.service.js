import { Op } from "sequelize";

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
} from "../../../models/index.js";

import Tag from "../../../models/Tag.js";
import ArticlesVus from "../../../models/ArticlesVus.js";

import {
  getPagination,
  getPaginationResult,
} from "../../../utils/pagination.utils.js";

import { trackEvent } from "../../analytics/analytics.service.js";
import { ANALYTICS_EVENTS } from "../../analytics/analytics.events.js";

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
 */
const detectSubCategoryByTags = async (titre = "", description = "") => {
  const tags = await Tag.findAll({
    attributes: ["Id_tags", "nom", "Id_subCategories"],
  });

  if (!tags.length) {
    return null;
  }

  const titreLower = titre.toLowerCase();
  const descriptionLower = description.toLowerCase();

  const scores = {};

  for (const tag of tags) {
    const tagName = tag.nom.toLowerCase().trim();

    if (!tagName || !tag.Id_subCategories) {
      continue;
    }

    let score = 0;

    if (titreLower.includes(tagName)) {
      score += 5;
    }

    if (descriptionLower.includes(tagName)) {
      score += 2;
    }

    if (score === 0) {
      continue;
    }

    const subCategoryId = tag.Id_subCategories;

    if (!scores[subCategoryId]) {
      scores[subCategoryId] = 0;
    }

    scores[subCategoryId] += score;
  }

  const rankedSubCategories = Object.entries(scores).sort(
    ([, scoreA], [, scoreB]) => scoreB - scoreA,
  );

  if (!rankedSubCategories.length) {
    return null;
  }

  const [bestSubCategoryId, bestScore] = rankedSubCategories[0];

  if (bestScore <= 0) {
    return null;
  }

  return bestSubCategoryId;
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

    const where = {};

    if (userId) {
      where.Id_users = {
        [Op.ne]: userId,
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
      await Notification.bulkCreate(
        abonnements.map((abonnement) => ({
          Id_users: abonnement.Id_user_abonne,
          Id_articles: article.Id_articles,
          type: "article",
          contenu: `${user.pseudo} a publié un nouvel article : ${article.titre}`,
          lu: false,
          created_at: new Date(),
          updated_at: new Date(),
        })),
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

    const relatedProposals = await PropositionTroc.findAll({
      where: {
        [Op.or]: [
          { Id_articles: id },
          {
            Id_article_propose: id,
          },
        ],
      },
      attributes: ["Id_propositions_troc"],
    });

    const proposalIds = relatedProposals.map(
      (proposal) => proposal.Id_propositions_troc,
    );

    if (proposalIds.length) {
      await Messages.destroy({
        where: {
          Id_propositions_troc: proposalIds,
        },
      });

      await PropositionTroc.destroy({
        where: {
          Id_propositions_troc: proposalIds,
        },
      });
    }

    await Favorite.destroy({
      where: {
        Id_articles: id,
      },
    });

    await ArticlesVus.destroy({
      where: {
        Id_articles: id,
      },
    });

    await Report.destroy({
      where: {
        Id_articles: id,
      },
    });

    await ArticlePhoto.destroy({
      where: {
        Id_articles: id,
      },
    });

    await SouhaitEchange.destroy({
      where: {
        Id_articles: id,
      },
    });

    await article.destroy();

    return {
      message: "Article supprimé avec succès.",
    };
  } catch (error) {
    console.error("Erreur suppression article :", error);

    throw error;
  }
};

/*
 * Articles du swipe.
 */
export const getSwipeArticlesService = async (userId, query = {}) => {
  try {
    const articlesVus = await ArticlesVus.findAll({
      where: {
        Id_users: userId,
      },
      attributes: ["Id_articles"],
    });

    const articlesVusIds = articlesVus.map(
      (articleVu) => articleVu.Id_articles,
    );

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
      Id_users: {
        [Op.ne]: userId,
      },
    };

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

    if (articlesVusIds.length > 0) {
      where.Id_articles = {
        [Op.notIn]: articlesVusIds,
      };
    }

    const articles = await Article.findAll({
      where,
      order: [["created_at", "DESC"]],

      include: [
        {
          model: User,
          as: "user",
          attributes: ["Id_users", "pseudo", "prenom", "nom"],

          where: Id_villes
            ? {
                Id_villes,
              }
            : undefined,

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
                  required: Boolean(region),

                  ...(region
                    ? {
                        where: {
                          nom: {
                            [Op.iLike]: `%${region}%`,
                          },
                        },
                      }
                    : {}),
                },
              ],
            },
          ],
        },

        {
          model: SubCategory,
          as: "subCategory",
          required: Boolean(Id_categories || Id_subCategories),
          attributes: ["Id_subCategories", "nom"],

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
              required: Boolean(Id_categories),
              attributes: ["Id_categories", "nom"],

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

    return articles;
  } catch (error) {
    console.error("Erreur récupération articles pour le swipe :", error);

    throw error;
  }
};
