import { Op } from "sequelize";

import User from "../../../models/User.js";
import Role from "../../../models/Role.js";
import Ville from "../../../models/Ville.js";
import UserPhoto from "../../../models/UserPhoto.js";
import Article from "../../../models/Article.js";
import ArticlePhoto from "../../../models/ArticlePhoto.js";
import Favorite from "../../../models/Favorite.js";
import ArticlesVus from "../../../models/ArticlesVus.js";
import PropositionTroc from "../../../models/PropositionTroc.js";
import {
  Category,
  EtatArticle,
  SouhaitEchange,
  SubCategory,
  TypeAnnonce,
  Abonnement,
} from "../../../models/index.js";
import Report from "../../../models/Report.js";
import Notation from "../../../models/Notation.js";
import Notification from "../../../models/Notification.js";
import Messages from "../../../models/Messages.js";
import ConversationParticipant from "../../../models/ConversationParticipant.js";
import Conversation from "../../../models/Conversation.js";
import sequelize from "../../../config/database.js";

const userAttributes = { exclude: ["motsDePasse"] };

const receivedRatingsInclude = {
  model: Notation,
  as: "notations",
  attributes: [
    "Id_notation",
    "note",
    "commentaire",
    "Id_user_notateur",
    "Id_propositions_troc",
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
};

const userIncludes = [
  { model: Role, as: "role", attributes: ["Id_roles", "nom"] },
  { model: Ville, as: "ville", attributes: ["Id_villes", "nom"] },
  receivedRatingsInclude,
  {
    model: UserPhoto,
    as: "photos",
    attributes: ["Id_usersPhotos", "photo", "created_at"],
    required: false,
  },
];

export const getUserByIdService = async (id) => {
  const user = await User.findByPk(id, {
    attributes: userAttributes,
    include: userIncludes,
  });

  if (!user) {
    const error = new Error("Utilisateur introuvable");
    error.statusCode = 404;
    throw error;
  }

  return user;
};

export const getMyProfileService = async (id) => {
  const user = await getUserByIdService(id);
  const [articles, favorites, proposalsSent, proposalsReceived] =
    await Promise.all([
      Article.count({ where: { Id_users: id } }),
      Favorite.count({ where: { Id_users: id } }),
      PropositionTroc.count({ where: { Id_users: id } }),
      PropositionTroc.count({
        include: [
          {
            model: Article,
            as: "article",
            where: { Id_users: id },
            required: true,
          },
        ],
      }),
    ]);

  return {
    ...user.toJSON(),
    stats: { articles, favorites, proposalsSent, proposalsReceived },
  };
};

export const exportMyDataService = async (id) => {
  const user = await User.findByPk(id, {
    attributes: userAttributes,
    include: userIncludes,
  });

  if (!user) {
    const error = new Error("Utilisateur introuvable");
    error.statusCode = 404;
    throw error;
  }

  const userArticles = await Article.findAll({
    where: { Id_users: id },
    attributes: ["Id_articles"],
  });
  const articleIds = userArticles.map((article) => article.Id_articles);

  const [
    photos,
    articles,
    favorites,
    viewedArticles,
    conversations,
    messages,
    notifications,
    proposals,
    ratingsReceived,
    ratingsGiven,
    reports,
    subscriptions,
  ] = await Promise.all([
    UserPhoto.findAll({
      where: { Id_users: id },
      attributes: ["Id_usersPhotos", "photo", "created_at"],
    }),
    Article.findAll({
      where: { Id_users: id },
      include: [
        {
          model: ArticlePhoto,
          as: "photos",
          attributes: ["Id_photosArticle", "url", "ordre"],
          required: false,
        },
      ],
    }),
    Favorite.findAll({ where: { Id_users: id } }),
    ArticlesVus.findAll({ where: { Id_users: id } }),
    ConversationParticipant.findAll({
      where: { Id_users: id },
      attributes: [
        "Id_conversationsParticipants",
        "Id_conversations",
        "created_at",
      ],
    }),
    Messages.findAll({
      where: { Id_users: id },
      attributes: [
        "Id_messages",
        "Id_conversations",
        "contenu",
        "photo_url",
        "lu",
        "created_at",
      ],
    }),
    Notification.findAll({ where: { Id_users: id } }),
    PropositionTroc.findAll({
      where: {
        [Op.or]: [
          { Id_users: id },
          ...(articleIds.length > 0
            ? [{ Id_articles: { [Op.in]: articleIds } }]
            : []),
        ],
      },
    }),
    Notation.findAll({ where: { Id_users: id } }),
    Notation.findAll({ where: { Id_user_notateur: id } }),
    Report.findAll({
      where: {
        [Op.or]: [{ Id_users: id }, { Id_user_signale: id }],
      },
    }),
    Abonnement.findAll({
      where: {
        [Op.or]: [{ Id_user_abonne: id }, { Id_user_suivi: id }],
      },
    }),
  ]);

  return {
    generatedAt: new Date().toISOString(),
    account: user.toJSON(),
    profilePhotos: photos,
    articles,
    favorites,
    viewedArticles,
    conversations,
    messages,
    notifications,
    proposals,
    ratingsReceived,
    ratingsGiven,
    reports,
    subscriptions,
  };
};

export const getPublicUserProfileService = async (id) => {
  const user = await User.findByPk(id, {
    attributes: ["Id_users", "pseudo", "prenom", "nom"],
    include: [
      {
        model: Ville,
        as: "ville",
        attributes: ["Id_villes", "nom"],
        required: false,
      },
      {
        model: UserPhoto,
        as: "photos",
        attributes: ["Id_usersPhotos", "photo"],
        required: false,
      },
      receivedRatingsInclude,
    ],
  });

  if (!user) {
    const error = new Error("Utilisateur introuvable");
    error.statusCode = 404;
    throw error;
  }

  const articles = await Article.findAll({
    where: { Id_users: id },
    attributes: [
      "Id_articles",
      "titre",
      "description",
      "Id_users",
      "Id_subCategories",
      "Id_etatArticle",
      "Id_typeAnnonce",
      "created_at",
      "updated_at",
    ],
    include: [
      {
        model: ArticlePhoto,
        as: "photos",
        attributes: ["Id_photosArticle", "url", "ordre"],
        required: false,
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
    ],
    order: [["created_at", "DESC"]],
  });

  return {
    ...user.toJSON(),
    articles,
    stats: {
      articles: articles.length,
    },
  };
};

export const modifierProfilService = async ({
  id,
  prenom,
  nom,
  pseudo,
  email,
  Id_villes,
}) => {
  const user = await User.findByPk(id);
  if (!user) {
    const error = new Error("Utilisateur introuvable");
    error.statusCode = 404;
    throw error;
  }

  if (email !== undefined && email !== user.email) {
    const existingEmail = await User.findOne({ where: { email } });
    if (existingEmail && existingEmail.Id_users !== id) {
      const error = new Error("Cet email est déjà utilisé");
      error.statusCode = 409;
      throw error;
    }
  }

  if (pseudo !== undefined && pseudo !== user.pseudo) {
    const existingPseudo = await User.findOne({ where: { pseudo } });
    if (existingPseudo && existingPseudo.Id_users !== id) {
      const error = new Error("Ce pseudo est déjà utilisé");
      error.statusCode = 409;
      throw error;
    }
  }

  if (Id_villes !== undefined) {
    if (Id_villes === "" || Id_villes === null) {
      user.Id_villes = null;
    } else {
      const ville = await Ville.findByPk(Id_villes);
      if (!ville) {
        const error = new Error("Ville introuvable");
        error.statusCode = 400;
        throw error;
      }
      user.Id_villes = Id_villes;
    }
  }

  if (prenom !== undefined) user.prenom = prenom;
  if (nom !== undefined) user.nom = nom;
  if (pseudo !== undefined) user.pseudo = pseudo;
  if (email !== undefined) user.email = email;
  user.updated_at = new Date();
  await user.save();

  return getMyProfileService(id);
};

export const supprimerCompteService = async (id) => {
  const transaction = await sequelize.transaction();

  try {
    const user = await User.findByPk(id, { transaction });
    if (!user) {
      const error = new Error("Utilisateur introuvable");
      error.statusCode = 404;
      throw error;
    }

    const userArticles = await Article.findAll({
      where: { Id_users: id },
      attributes: ["Id_articles"],
      transaction,
    });
    const articleIds = userArticles.map((article) => article.Id_articles);
    const proposals = await PropositionTroc.findAll({
      where: {
        [Op.or]: [
          { Id_users: id },
          ...(articleIds.length
            ? [{ Id_articles: articleIds }, { Id_article_propose: articleIds }]
            : []),
        ],
      },
      attributes: ["Id_propositions_troc"],
      transaction,
    });
    const proposalIds = proposals.map(
      (proposal) => proposal.Id_propositions_troc,
    );

    if (proposalIds.length) {
      await Messages.destroy({
        where: { Id_propositions_troc: proposalIds },
        transaction,
      });
      await PropositionTroc.destroy({
        where: { Id_propositions_troc: proposalIds },
        transaction,
      });
    }

    if (articleIds.length) {
      await Favorite.destroy({ where: { Id_articles: articleIds }, transaction });
      await ArticlesVus.destroy({ where: { Id_articles: articleIds }, transaction });
      await Report.destroy({ where: { Id_articles: articleIds }, transaction });
      await ArticlePhoto.destroy({ where: { Id_articles: articleIds }, transaction });
      await SouhaitEchange.destroy({ where: { Id_articles: articleIds }, transaction });
      await Article.destroy({ where: { Id_articles: articleIds }, transaction });
    }

    const userParticipations = await ConversationParticipant.findAll({
      where: { Id_users: id },
      attributes: ["Id_conversations"],
      transaction,
    });
    const conversationIds = userParticipations.map(
      (participation) => participation.Id_conversations,
    );

    await Messages.destroy({ where: { Id_users: id }, transaction });
    await ConversationParticipant.destroy({ where: { Id_users: id }, transaction });

    if (conversationIds.length) {
      const remainingParticipations = await ConversationParticipant.findAll({
        where: { Id_conversations: conversationIds },
        attributes: ["Id_conversations"],
        transaction,
      });
      const remainingConversationIds = new Set(
        remainingParticipations.map(
          (participation) => participation.Id_conversations,
        ),
      );
      const emptyConversationIds = conversationIds.filter(
        (conversationId) => !remainingConversationIds.has(conversationId),
      );

      if (emptyConversationIds.length) {
        await Messages.destroy({
          where: { Id_conversations: emptyConversationIds },
          transaction,
        });
        await Conversation.destroy({
          where: { Id_conversations: emptyConversationIds },
          transaction,
        });
      }
    }
    await Favorite.destroy({ where: { Id_users: id }, transaction });
    await ArticlesVus.destroy({ where: { Id_users: id }, transaction });
    await Report.destroy({ where: { Id_users: id }, transaction });
    await Report.destroy({ where: { Id_user_signale: id }, transaction });
    await Notation.destroy({
      where: {
        [Op.or]: [
          { Id_users: id },
          { Id_user_notateur: id },
        ],
      },
      transaction,
    });
    await Notification.destroy({ where: { Id_users: id }, transaction });
    await Abonnement.destroy({
      where: {
        [Op.or]: [
          { Id_user_abonne: id },
          { Id_user_suivi: id },
        ],
      },
      transaction,
    });
    await UserPhoto.destroy({ where: { Id_users: id }, transaction });
    await user.destroy({ transaction });

    await transaction.commit();
    return { message: "Compte supprimé avec succès" };
  } catch (error) {
    await transaction.rollback();
    console.error("Erreur suppression compte :", error);
    throw error;
  }
};

export const getUsersService = async () =>
  User.findAll({
    attributes: userAttributes,
    include: userIncludes,
    order: [["created_at", "DESC"]],
  });
