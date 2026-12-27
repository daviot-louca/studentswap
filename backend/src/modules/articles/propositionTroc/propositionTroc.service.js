import PropositionTroc from "../../../models/PropositionTroc.js";
import Article from "../../../models/Article.js";
import User from "../../../models/User.js";
import Conversation from "../../../models/Conversation.js";
import ConversationParticipant from "../../../models/ConversationParticipant.js";
import Messages from "../../../models/Messages.js";
import ArticlePhoto from "../../../models/ArticlePhoto.js";
import Report from "../../../models/Report.js";
import Favorite from "../../../models/Favorite.js";
import { refreshBadgesAfterExchange } from "../../badges/badges.service.js";
import { Op } from "sequelize";

import { emitToUsers } from "../../../chats/io.js";
import { emitNewMessage } from "../../../chats/messageEvents.js";

import { trackEvent } from "../../analytics/analytics.service.js";
import { ANALYTICS_EVENTS } from "../../analytics/analytics.events.js";
import { assertNotBlocked } from "../../aboutUsers/blocages/blocages.service.js";

import {
  createNotification,
  notifyUsers,
} from "../../aboutUsers/notifications/notifications.service.js";
import {
  canConfirmReception,
  completeRendezVousIfDone,
} from "../../rendezVous/rendezVous.service.js";


// ============================================================
// Helpers messages automatiques
// ============================================================

const MESSAGE_INCLUDE = [
  {
    association: "user",
    attributes: ["Id_users", "pseudo", "prenom", "nom"],
  },
  {
    association: "proposition",
    required: false,
    include: [
      {
        association: "article",
        required: false,
        include: [{ association: "photos", required: false }],
      },
      {
        association: "articlePropose",
        required: false,
        include: [{ association: "photos", required: false }],
      },
      {
        association: "user",
        required: false,
        attributes: ["Id_users", "pseudo", "prenom", "nom"],
      },
    ],
  },
];

// Retrouve la conversation qui contient la proposition
export const findPropositionConversationId = async (propositionId) => {
  const message = await Messages.findOne({
    where: { Id_propositions_troc: propositionId },
    attributes: ["Id_conversations"],
    order: [["created_at", "ASC"]],
  });

  return message?.Id_conversations || null;
};

// Crée un message dans la conversation et l'envoie en temps réel
export const postAutomaticMessage = async ({
  conversationId,
  userId,
  contenu,
  type = "text",
  propositionId = null,
}) => {
  if (!conversationId) {
    return null;
  }

  const now = new Date();

  const message = await Messages.create({
    Id_conversations: conversationId,
    Id_users: userId,
    Id_propositions_troc: propositionId,
    contenu,
    type,
    lu: false,
    created_at: now,
    updated_at: now,
  });

  const fullMessage = await Messages.findByPk(message.Id_messages, {
    include: MESSAGE_INCLUDE,
  });

  await emitNewMessage(conversationId, {
    message: fullMessage,
    senderId: userId,
    conversationId,
  });

  return fullMessage;
};

const getDisplayName = (user, fallback) =>
  user?.pseudo ||
  [user?.prenom, user?.nom].filter(Boolean).join(" ") ||
  fallback;

// ============================================================
// Récupérer les propositions de l'utilisateur
// ============================================================

/*
 * Prévient en temps réel les deux personnes d'une proposition
 * (demandeur et propriétaire) qu'elle a changé : statut, réception,
 * rendez-vous... Les pages concernées se rechargent.
 */
export const emitPropositionUpdated = async (proposition, extra = {}) => {
  if (!proposition?.Id_propositions_troc) {
    return;
  }

  try {
    const ownerId =
      proposition.article?.Id_users ??
      (
        await Article.findByPk(proposition.Id_articles, {
          attributes: ["Id_users"],
        })
      )?.Id_users;

    emitToUsers([proposition.Id_users, ownerId], "proposition:updated", {
      propositionId: proposition.Id_propositions_troc,
      statut: proposition.statut,
      ...extra,
    });
  } catch (error) {
    console.error("Erreur émission proposition:updated :", error?.message || error);
  }
};

export const getPropositionsTrocService = async (userId) => {
  try {
    const proposals = await PropositionTroc.findAll({
      where: {
        [Op.or]: [{ Id_users: userId }, { "$article.Id_users$": userId }],
      },

      include: [
        {
          model: User,
          as: "user",
          attributes: ["Id_users", "pseudo", "prenom", "nom"],
        },

        {
          model: Article,
          as: "article",
          include: [
            {
              model: ArticlePhoto,
              as: "photos",
              required: false,
            },
          ],
        },

        {
          model: Article,
          as: "articlePropose",
          required: false,
          include: [
            {
              model: ArticlePhoto,
              as: "photos",
              required: false,
            },
          ],
        },
      ],

      order: [["created_at", "DESC"]],
    });

    return proposals;
  } catch (error) {
    console.error("Erreur récupération propositions :", error);
    throw error;
  }
};

// ============================================================
// Récupérer une proposition
// ============================================================

export const getPropositionTrocByIdService = async (id, userId) => {
  try {
    const proposition = await PropositionTroc.findByPk(id, {
      include: [
        {
          model: User,
          as: "user",
          attributes: ["Id_users", "pseudo", "prenom", "nom"],
        },

        {
          model: Article,
          as: "article",
        },
      ],
    });

    if (!proposition) {
      const error = new Error("Proposition introuvable");
      error.statusCode = 404;
      throw error;
    }

    const isOwner = proposition.article?.Id_users === userId;

    if (proposition.Id_users !== userId && !isOwner) {
      const error = new Error(
        "Vous n'avez pas accès à cette proposition",
      );

      error.statusCode = 403;
      throw error;
    }

    return proposition;
  } catch (error) {
    console.error("Erreur récupération proposition :", error);
    throw error;
  }
};

// ============================================================
// Créer une demande de don ou une proposition d'échange
// ============================================================

export const createPropositionTrocService = async (userId, data) => {
  try {
    const type = data.type === "don" ? "don" : "exchange";

    // --------------------------------------------------------
    // Récupérer l'article demandé
    // --------------------------------------------------------

    const article = await Article.findByPk(data.Id_articles);

    if (!article) {
      const error = new Error("Article introuvable");
      error.statusCode = 404;
      throw error;
    }

    // --------------------------------------------------------
    // Impossible de demander son propre article
    // --------------------------------------------------------

    if (article.Id_users === userId) {
      const error = new Error(
        "Vous ne pouvez pas faire une demande sur votre propre article",
      );

      error.statusCode = 400;
      throw error;
    }

    await assertNotBlocked(userId, article.Id_users);

    if (article.est_vendu) {
      const error = new Error("Cet article n'est plus disponible");

      error.statusCode = 409;
      throw error;
    }

    // --------------------------------------------------------
    // Vérification de l'article proposé
    // uniquement pour un échange
    // --------------------------------------------------------

    let articlePropose = null;

    if (type === "exchange") {
      if (!data.Id_article_propose) {
        const error = new Error(
          "Vous devez sélectionner un article pour proposer un échange",
        );

        error.statusCode = 400;
        throw error;
      }

      if (data.Id_article_propose === data.Id_articles) {
        const error = new Error(
          "L'article proposé doit être différent de l'article demandé",
        );

        error.statusCode = 400;
        throw error;
      }

      articlePropose = await Article.findByPk(
        data.Id_article_propose,
      );

      if (!articlePropose) {
        const error = new Error("Article proposé introuvable");

        error.statusCode = 404;
        throw error;
      }

      if (articlePropose.Id_users !== userId) {
        const error = new Error(
          "Vous ne pouvez proposer qu'un de vos propres articles",
        );

        error.statusCode = 403;
        throw error;
      }

      if (articlePropose.est_vendu) {
        const error = new Error(
          "L'article proposé a déjà été échangé",
        );

        error.statusCode = 409;
        throw error;
      }
    }

    // --------------------------------------------------------
    // Vérifier une demande déjà existante
    // --------------------------------------------------------

    const existingProposition = await PropositionTroc.findOne({
      where: {
        Id_users: userId,
        Id_articles: data.Id_articles,
        statut: "en_attente",
      },
    });

    if (existingProposition) {
      const error = new Error(
        "Vous avez déjà une demande en attente pour cet article",
      );

      error.statusCode = 409;
      throw error;
    }

    // --------------------------------------------------------
    // Créer la proposition
    // --------------------------------------------------------

    const proposition = await PropositionTroc.create({
      Id_users: userId,
      Id_articles: data.Id_articles,
      message: data.message?.trim() || null,
      statut: "en_attente",
      type,
      Id_article_propose:
        type === "exchange"
          ? data.Id_article_propose
          : null,
    });

    // --------------------------------------------------------
    // Analytics : proposition créée
    // --------------------------------------------------------

    try {
      await trackEvent({
        event: ANALYTICS_EVENTS.PROPOSAL_CREATED,
        userId,
        articleId: proposition.Id_articles,
        metadata: {
          Id_propositions_troc:
            proposition.Id_propositions_troc,
          type,
          Id_article_propose:
            proposition.Id_article_propose || null,
        },
      });
    } catch (analyticsError) {
      console.error(
        "Erreur analytics création proposition :",
        analyticsError,
      );
    }

    // --------------------------------------------------------
    // Trouver le propriétaire de l'article
    // --------------------------------------------------------

    const ownerId = article.Id_users;

    // --------------------------------------------------------
    // Chercher une conversation existante
    // entre les deux utilisateurs
    // --------------------------------------------------------

    const userParticipations =
      await ConversationParticipant.findAll({
        where: {
          Id_users: userId,
        },
        attributes: ["Id_conversations"],
      });

    const ownerParticipations =
      await ConversationParticipant.findAll({
        where: {
          Id_users: ownerId,
        },
        attributes: ["Id_conversations"],
      });

    const userConversationIds = new Set(
      userParticipations.map(
        (participant) =>
          participant.Id_conversations,
      ),
    );

    let conversation = null;

    for (const participant of ownerParticipations) {
      if (
        userConversationIds.has(
          participant.Id_conversations,
        )
      ) {
        conversation = await Conversation.findByPk(
          participant.Id_conversations,
        );

        if (conversation) {
          break;
        }
      }
    }

    // --------------------------------------------------------
    // Créer une conversation si elle n'existe pas
    // --------------------------------------------------------

    if (!conversation) {
      conversation = await Conversation.create({});

      await ConversationParticipant.bulkCreate([
        {
          Id_conversations:
            conversation.Id_conversations,
          Id_users: userId,
        },
        {
          Id_conversations:
            conversation.Id_conversations,
          Id_users: ownerId,
        },
      ]);
    }

    // --------------------------------------------------------
    // Ajouter la demande dans la conversation
    // --------------------------------------------------------

    let conversationMessage;

    if (type === "don") {
      conversationMessage = `🎁 Demande de don\n\n${
        data.message?.trim() ||
        "Bonjour, je suis intéressé(e) par ton article. Serais-tu d'accord pour me le donner ?"
      }`;
    } else {
      conversationMessage = `🔄 Proposition d'échange\n\n${
        data.message?.trim() ||
        "Bonjour, je suis intéressé(e) par ton article. Serais-tu intéressé(e) par un échange ?"
      }`;
    }

    // Envoyé en temps réel : la demande apparaît sans recharger
    await postAutomaticMessage({
      conversationId: conversation.Id_conversations,
      userId,
      contenu: conversationMessage,
      propositionId: proposition.Id_propositions_troc,
    });

    // --------------------------------------------------------
    // Notification du propriétaire
    // --------------------------------------------------------

    try {
      const sender = await User.findByPk(userId, {
        attributes: [
          "Id_users",
          "pseudo",
          "prenom",
          "nom",
        ],
      });

      const senderName =
        sender?.pseudo ||
        [sender?.prenom, sender?.nom]
          .filter(Boolean)
          .join(" ") ||
        "Un utilisateur";

      await createNotification({
        userId: ownerId,
        type: "proposition",
        contenu:
          type === "don"
            ? `${senderName} vous a envoyé une demande de don.`
            : `${senderName} vous a envoyé une proposition d'échange.`,
        articleId: proposition.Id_articles,
      });
    } catch (notificationError) {
      // Une erreur de notification ne doit pas empêcher
      // la création de la proposition.
      console.error(
        "Erreur création notification proposition :",
        notificationError,
      );
    }

    await emitPropositionUpdated(proposition);

    return proposition;
  } catch (error) {
    console.error(
      "Erreur création proposition :",
      error,
    );

    throw error;
  }
};

// ------------------------------------------------------------
// Article vendu : notifications
// - les utilisateurs qui l'avaient en favori
// - les autres demandes en attente sont refusées automatiquement
// ------------------------------------------------------------

const notifySoldArticles = async (acceptedProposition, soldArticleIds) => {
  const articles = await Article.findAll({
    where: { Id_articles: soldArticleIds },
    attributes: ["Id_articles", "titre", "Id_users"],
  });

  const involvedUserIds = [
    acceptedProposition.Id_users,
    ...articles.map((article) => article.Id_users),
  ];

  for (const article of articles) {
    const favorites = await Favorite.findAll({
      where: { Id_articles: article.Id_articles },
      attributes: ["Id_users"],
    });

    await notifyUsers(
      favorites
        .map((favorite) => favorite.Id_users)
        .filter((id) => !involvedUserIds.includes(id)),
      {
        type: "favori_vendu",
        contenu: `« ${article.titre} », que tu avais en favori, a été échangé.`,
        articleId: article.Id_articles,
      },
    );
  }

  const pendingPropositions = await PropositionTroc.findAll({
    where: {
      statut: "en_attente",
      Id_propositions_troc: {
        [Op.ne]: acceptedProposition.Id_propositions_troc,
      },
      [Op.or]: [
        { Id_articles: soldArticleIds },
        { Id_article_propose: soldArticleIds },
      ],
    },
  });

  if (pendingPropositions.length === 0) {
    return;
  }

  await PropositionTroc.update(
    { statut: "refusee", updated_at: new Date() },
    {
      where: {
        Id_propositions_troc: pendingPropositions.map(
          (item) => item.Id_propositions_troc,
        ),
      },
    },
  );

  for (const item of pendingPropositions) {
    await emitPropositionUpdated(item, { statut: "refusee" });
  }

  const titleById = new Map(
    articles.map((article) => [article.Id_articles, article.titre]),
  );

  await Promise.allSettled(
    pendingPropositions.map((item) => {
      const title =
        titleById.get(item.Id_articles) ||
        titleById.get(item.Id_article_propose) ||
        "cet article";

      return createNotification({
        userId: item.Id_users,
        type: "troc_refuse",
        contenu: `« ${title} » n'est plus disponible : ta demande a été refusée automatiquement.`,
        articleId: item.Id_articles,
      });
    }),
  );
};

// ============================================================
// Modifier le statut d'une proposition
// ============================================================

export const updatePropositionTrocService = async (
  id,
  userId,
  data,
) => {
  try {
    const proposition = await PropositionTroc.findByPk(
      id,
      {
        include: [
          {
            model: Article,
            as: "article",
            include: [
              {
                model: ArticlePhoto,
                as: "photos",
                required: false,
              },
            ],
          },
          {
            model: Article,
            as: "articlePropose",
            required: false,
            include: [
              {
                model: ArticlePhoto,
                as: "photos",
                required: false,
              },
            ],
          },
        ],
      },
    );

    if (!proposition) {
      const error = new Error(
        "Proposition introuvable",
      );

      error.statusCode = 404;
      throw error;
    }

    const isProposer =
      proposition.Id_users === userId;

    const isArticleOwner =
      proposition.article?.Id_users === userId;

    if (!isProposer && !isArticleOwner) {
      const error = new Error(
        "Vous n'avez pas le droit de modifier cette proposition",
      );

      error.statusCode = 403;
      throw error;
    }

    const allowedStatuses = [
      "en_attente",
      "acceptee",
      "refusee",
      "annulee",
    ];

    if (!allowedStatuses.includes(data.statut)) {
      const error = new Error(
        "Statut de proposition invalide",
      );

      error.statusCode = 400;
      throw error;
    }

    if (
      isProposer &&
      !isArticleOwner &&
      data.statut !== "annulee"
    ) {
      const error = new Error(
        "Vous pouvez uniquement annuler votre demande",
      );

      error.statusCode = 403;
      throw error;
    }

    if (
      isArticleOwner &&
      !["acceptee", "refusee"].includes(
        data.statut,
      )
    ) {
      const error = new Error(
        "Le propriétaire peut uniquement accepter ou refuser la demande",
      );

      error.statusCode = 403;
      throw error;
    }

    const previousStatus = proposition.statut;
    const newStatus = data.statut;

    // Articles concernés : l'article demandé + l'article proposé (échange)
    const soldArticleIds = [
      proposition.Id_articles,
      proposition.Id_article_propose,
    ].filter(Boolean);

    if (newStatus === "acceptee" && previousStatus !== "acceptee") {
      const alreadySold = await Article.count({
        where: {
          Id_articles: soldArticleIds,
          est_vendu: true,
        },
      });

      if (alreadySold > 0) {
        const error = new Error(
          "Un des articles de cette proposition a déjà été échangé",
        );

        error.statusCode = 409;
        throw error;
      }
    }

    proposition.statut = newStatus;

    if (data.message !== undefined) {
      proposition.message = data.message;
    }

    await proposition.save();

    // Proposition acceptée : les articles passent en "vendu"
    if (newStatus === "acceptee" && previousStatus !== "acceptee") {
      await Article.update(
        {
          est_vendu: true,
          vendu_at: new Date(),
        },
        {
          where: {
            Id_articles: soldArticleIds,
          },
        },
      );
    }

    if (newStatus === "acceptee" && previousStatus !== "acceptee") {
      try {
        await notifySoldArticles(proposition, soldArticleIds);
      } catch (notificationError) {
        console.error(
          "Erreur notifications article vendu :",
          notificationError,
        );
      }
    }

    // Demande annulée par le demandeur : on prévient le propriétaire
    if (
      newStatus === "annulee" &&
      previousStatus === "en_attente" &&
      proposition.article?.Id_users
    ) {
      try {
        const proposer = await User.findByPk(userId, {
          attributes: ["Id_users", "pseudo", "prenom", "nom"],
        });

        await createNotification({
          userId: proposition.article.Id_users,
          type: "troc_annule",
          contenu: `${getDisplayName(proposer, "Un utilisateur")} a annulé sa demande pour « ${proposition.article.titre} ».`,
          articleId: proposition.Id_articles,
        });
      } catch (notificationError) {
        console.error(
          "Erreur notification annulation proposition :",
          notificationError,
        );
      }
    }

    // --------------------------------------------------------
    // Analytics : proposition acceptée
    // --------------------------------------------------------

    if (
      previousStatus !== newStatus &&
      newStatus === "acceptee"
    ) {
      try {
        await trackEvent({
          event: ANALYTICS_EVENTS.PROPOSAL_ACCEPTED,
          userId,
          articleId: proposition.Id_articles,
          metadata: {
            Id_propositions_troc:
              proposition.Id_propositions_troc,
            type: proposition.type,
            proposerId:
              proposition.Id_users,
            ownerId:
              proposition.article?.Id_users ||
              null,
          },
        });
      } catch (analyticsError) {
        console.error(
          "Erreur analytics acceptation proposition :",
          analyticsError,
        );
      }
    }

    // --------------------------------------------------------
    // Analytics : proposition refusée
    // --------------------------------------------------------

    if (
      previousStatus !== newStatus &&
      newStatus === "refusee"
    ) {
      try {
        await trackEvent({
          event: ANALYTICS_EVENTS.PROPOSAL_REFUSED,
          userId,
          articleId: proposition.Id_articles,
          metadata: {
            Id_propositions_troc:
              proposition.Id_propositions_troc,
            type: proposition.type,
            proposerId:
              proposition.Id_users,
            ownerId:
              proposition.article?.Id_users ||
              null,
          },
        });
      } catch (analyticsError) {
        console.error(
          "Erreur analytics refus proposition :",
          analyticsError,
        );
      }
    }

    // --------------------------------------------------------
    // Message automatique : vérification de la réception
    // --------------------------------------------------------

    if (
      previousStatus !== newStatus &&
      newStatus === "acceptee"
    ) {
      try {
        const conversationId =
          await findPropositionConversationId(
            proposition.Id_propositions_troc,
          );

        await postAutomaticMessage({
          conversationId,
          userId,
          type: "reception_check",
          propositionId:
            proposition.Id_propositions_troc,
          contenu:
            proposition.type === "don"
              ? "✅ Demande acceptée ! Fixez le rendez-vous au point Swap. Une fois la rencontre confirmée par les deux, confirme la réception ici ou signale un problème."
              : "✅ Échange accepté ! Fixez le rendez-vous au point Swap. Une fois la rencontre confirmée par les deux, confirmez chacun la réception ici ou signalez un problème.",
        });
      } catch (messageError) {
        console.error(
          "Erreur message automatique acceptation :",
          messageError,
        );
      }
    }

    // --------------------------------------------------------
    // Notification du demandeur
    // --------------------------------------------------------

    if (
      isArticleOwner &&
      ["acceptee", "refusee"].includes(
        newStatus,
      ) &&
      previousStatus !== newStatus
    ) {
      try {
        const owner = await User.findByPk(userId, {
          attributes: [
            "Id_users",
            "pseudo",
            "prenom",
            "nom",
          ],
        });

        const ownerName =
          owner?.pseudo ||
          [owner?.prenom, owner?.nom]
            .filter(Boolean)
            .join(" ") ||
          "Le propriétaire";

        await createNotification({
          userId: proposition.Id_users,
          type:
            newStatus === "acceptee"
              ? "troc_accepte"
              : "troc_refuse",
          contenu:
            newStatus === "acceptee"
              ? `${ownerName} a accepté votre proposition.`
              : `${ownerName} a refusé votre proposition.`,
          articleId: proposition.Id_articles,
        });
      } catch (notificationError) {
        console.error(
          "Erreur création notification réponse proposition :",
          notificationError,
        );
      }
    }

    await emitPropositionUpdated(proposition);

    return proposition;
  } catch (error) {
    console.error(
      "Erreur modification proposition :",
      error,
    );

    throw error;
  }
};

// ============================================================
// Confirmer la réception d'un article ou signaler un problème
// ============================================================

export const confirmReceptionService = async (
  id,
  userId,
  { resultat, description },
) => {
  const proposition = await PropositionTroc.findByPk(id, {
    include: [
      { model: Article, as: "article" },
      { model: Article, as: "articlePropose", required: false },
    ],
  });

  if (!proposition) {
    const error = new Error("Proposition introuvable");
    error.statusCode = 404;
    throw error;
  }

  const isProposer = proposition.Id_users === userId;
  const isArticleOwner = proposition.article?.Id_users === userId;

  if (!isProposer && !isArticleOwner) {
    const error = new Error("Vous n'avez pas accès à cette proposition");
    error.statusCode = 403;
    throw error;
  }

  if (proposition.statut !== "acceptee") {
    const error = new Error(
      "La réception ne peut être confirmée que pour une proposition acceptée",
    );
    error.statusCode = 400;
    throw error;
  }

  // Le demandeur reçoit l'article demandé.
  // Le propriétaire ne reçoit quelque chose que lors d'un échange.
  if (isArticleOwner && !isProposer && proposition.type !== "exchange") {
    const error = new Error("Vous n'avez aucun article à recevoir pour ce don");
    error.statusCode = 400;
    throw error;
  }

  // Lieu validé et rencontre confirmée par les deux avant toute réponse
  if (!(await canConfirmReception(proposition.Id_propositions_troc))) {
    const error = new Error(
      "Confirmez d'abord tous les deux votre rencontre au point Swap",
    );
    error.statusCode = 400;
    throw error;
  }

  const field = isProposer ? "reception_demandeur" : "reception_proprietaire";

  if (proposition[field]) {
    const error = new Error("Vous avez déjà répondu pour cet échange");
    error.statusCode = 409;
    throw error;
  }

  const receivedArticle = isProposer
    ? proposition.article
    : proposition.articlePropose;

  const otherUserId = isProposer
    ? proposition.article?.Id_users
    : proposition.Id_users;

  const articleTitle = receivedArticle?.titre || "l'article";

  proposition[field] = resultat === "recu" ? "recue" : "probleme";
  proposition[`${field}_at`] = new Date();
  proposition.updated_at = new Date();
  await proposition.save();

  // Objet remis et reçu : le rendez-vous au point Swap est terminé
  if (resultat === "recu") {
    try {
      await completeRendezVousIfDone(proposition.Id_propositions_troc);
    } catch (rendezVousError) {
      console.error("Erreur fin rendez-vous :", rendezVousError);
    }
  }

  // Un problème crée un signalement traité par la modération
  if (resultat === "probleme" && otherUserId) {
    await Report.create({
      motif: "Problème lors d'un échange",
      description:
        description?.trim() ||
        `Article « ${articleTitle} » non reçu ou non conforme.`,
      statut: "en_attente",
      Id_users: userId,
      Id_user_signale: otherUserId,
      Id_articles: receivedArticle?.Id_articles || null,
    });
  }

  try {
    const conversationId = await findPropositionConversationId(
      proposition.Id_propositions_troc,
    );

    await postAutomaticMessage({
      conversationId,
      userId,
      contenu:
        resultat === "recu"
          ? `📦 J'ai bien reçu l'article « ${articleTitle} ». Merci !`
          : `⚠️ J'ai signalé un problème concernant l'article « ${articleTitle} ». L'équipe Swapply va examiner la situation.${
              description?.trim() ? `\n\n${description.trim()}` : ""
            }`,
    });
  } catch (messageError) {
    console.error("Erreur message automatique réception :", messageError);
  }

  if (otherUserId) {
    try {
      const sender = await User.findByPk(userId, {
        attributes: ["Id_users", "pseudo", "prenom", "nom"],
      });
      const senderName = getDisplayName(sender, "Un utilisateur");

      await createNotification({
        userId: otherUserId,
        type: resultat === "recu" ? "reception_confirmee" : "probleme_echange",
        contenu:
          resultat === "recu"
            ? `${senderName} a confirmé la réception de « ${articleTitle} ».`
            : `${senderName} a signalé un problème avec « ${articleTitle} ».`,
        articleId: receivedArticle?.Id_articles || null,
      });
    } catch (notificationError) {
      console.error(
        "Erreur notification réception :",
        notificationError,
      );
    }
  }

  // Badges : en arrière-plan, la confirmation n'attend pas
  if (resultat === "recu") {
    refreshBadgesAfterExchange([userId, otherUserId]);
  }

  await emitPropositionUpdated(proposition);

  return proposition;
};

// ============================================================
// Supprimer une proposition
// ============================================================

export const deletePropositionTrocService = async (
  id,
  userId,
) => {
  try {
    const proposition =
      await PropositionTroc.findByPk(id);

    if (!proposition) {
      const error = new Error(
        "Proposition introuvable",
      );

      error.statusCode = 404;
      throw error;
    }

    if (proposition.Id_users !== userId) {
      const error = new Error(
        "Vous ne pouvez pas supprimer cette proposition",
      );

      error.statusCode = 403;
      throw error;
    }

    await proposition.destroy();

    await emitPropositionUpdated(proposition, { deleted: true });

    return true;
  } catch (error) {
    console.error(
      "Erreur suppression proposition :",
      error,
    );

    throw error;
  }
};