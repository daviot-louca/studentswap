import webpush from "web-push";

import { Op } from "sequelize";

import { emitToUsers } from "../../../chats/io.js";
import { apnsConfigured, isDeadToken, sendApns } from "../../../utils/apns.js";
import { getBlockedUserIds } from "../blocages/blocages.service.js";

import {
  Notification,
  UserPushSubscription,
  DeviceToken,
  ConversationParticipant,
  Messages,
  PropositionTroc,
  Article,
} from "../../../models/index.js";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const isValidUuid = (value) => {
  return typeof value === "string" && UUID_REGEX.test(value);
};

const vapidPublicKey = process.env.VAPID_PUBLIC_KEY;

const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY;

const vapidSubject = process.env.VAPID_SUBJECT;

const pushConfigured = Boolean(
  vapidPublicKey && vapidPrivateKey && vapidSubject,
);

if (pushConfigured) {
  webpush.setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey);
} else {
  console.warn(
    "Web Push non configuré : VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY ou VAPID_SUBJECT manquant.",
  );
}

/**
 * Envoie une notification push à tous les appareils
 * enregistrés de l'utilisateur.
 */
const sendPushNotification = async ({ userId, notification }) => {
  if (!pushConfigured) {
    return;
  }

  const subscriptions = await UserPushSubscription.findAll({
    where: {
      Id_users: userId,
    },
  });

  if (!subscriptions.length) {
    return;
  }

  const payload = JSON.stringify({
    title: "Swapply",
    body: notification.contenu,
    type: notification.type,
    notificationId: notification.Id_notifications,
    articleId: notification.Id_articles || null,
  });

  await Promise.all(
    subscriptions.map(async (subscription) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: subscription.endpoint,

            keys: {
              p256dh: subscription.p256dh,

              auth: subscription.auth,
            },
          },
          payload,
        );
      } catch (error) {
        console.error("Erreur envoi notification push :", error);

        /*
         * 404 et 410 signifient généralement
         * que l'abonnement n'est plus valide.
         */
        if (error?.statusCode === 404 || error?.statusCode === 410) {
          await subscription.destroy();
        }
      }
    }),
  );
};

/**
 * Envoie la notification aux iPhone de l'utilisateur (APNs).
 */
const sendIosNotification = async ({ userId, notification }) => {
  if (!apnsConfigured) {
    return;
  }

  const devices = await DeviceToken.findAll({ where: { Id_users: userId } });

  if (!devices.length) {
    return;
  }

  const badge = await Notification.count({
    where: { Id_users: userId, lu: false },
  });

  const payload = {
    aps: {
      alert: { title: "Swapply", body: notification.contenu },
      sound: "default",
      badge,
      "thread-id": notification.type,
    },
    type: notification.type,
    notificationId: notification.Id_notifications,
    articleId: notification.Id_articles || null,
  };

  await Promise.all(
    devices.map(async (device) => {
      const result = await sendApns({
        token: device.token,
        environnement: device.environnement,
        payload,
      });

      if (isDeadToken(result)) {
        await device.destroy();
      } else if (result.status !== 200) {
        console.error("Erreur APNs :", result.status, result.reason);
      }
    }),
  );
};

/**
 * Récupère les notifications d'un utilisateur.
 *
 * Retourne :
 * - les notifications les plus récentes ;
 * - le nombre total de notifications non lues.
 */
export const getUserNotifications = async (userId, options = {}) => {
  const parsedLimit = Number.parseInt(options.limit, 10);

  const limit =
    Number.isInteger(parsedLimit) && parsedLimit > 0
      ? Math.min(parsedLimit, 100)
      : 50;

  const notifications = await Notification.findAll({
    where: {
      Id_users: userId,
    },

    order: [
      ["lu", "ASC"],
      ["created_at", "DESC"],
    ],

    limit,
  });

  const unreadCount = await Notification.count({
    where: {
      Id_users: userId,
      lu: false,
    },
  });

  return {
    notifications,
    unreadCount,
  };
};

/**
 * Compteurs des pastilles (notifications, messages non lus et
 * matchs en attente) en une seule requête légère, sans renvoyer
 * les listes.
 */
export const getUnreadCounts = async (userId) => {
  const participations = await ConversationParticipant.findAll({
    where: { Id_users: userId },
    attributes: ["Id_conversations"],
    raw: true,
  });

  const conversationIds = participations.map(
    (participation) => participation.Id_conversations,
  );

  const blockedIds = await getBlockedUserIds(userId);

  const [notifications, messages, matchs] = await Promise.all([
    Notification.count({
      where: { Id_users: userId, lu: false },
    }),

    conversationIds.length
      ? Messages.count({
          where: {
            Id_conversations: { [Op.in]: conversationIds },
            Id_users: { [Op.ne]: userId, [Op.notIn]: blockedIds },
            lu: false,
          },
        })
      : 0,

    // Matchs : demandes reçues en attente sur mes articles
    PropositionTroc.count({
      where: {
        statut: "en_attente",
        Id_users: { [Op.ne]: userId, [Op.notIn]: blockedIds },
      },
      include: [
        {
          model: Article,
          as: "article",
          attributes: [],
          where: { Id_users: userId },
          required: true,
        },
      ],
    }),
  ]);

  return { notifications, messages, matchs };
};

/**
 * Récupère une notification appartenant
 * à l'utilisateur connecté.
 */
export const getNotificationById = async (notificationId, userId) => {
  const notification = await Notification.findOne({
    where: {
      Id_notifications: notificationId,

      Id_users: userId,
    },
  });

  if (!notification) {
    const error = new Error("NOTIFICATION_NOT_FOUND");

    error.statusCode = 404;

    throw error;
  }

  return notification;
};

/**
 * Marque une notification comme lue.
 */
export const markNotificationAsRead = async (notificationId, userId) => {
  const notification = await getNotificationById(notificationId, userId);

  if (!notification.lu) {
    await notification.update({
      lu: true,
      updated_at: new Date(),
    });
  }

  return notification;
};

/**
 * Marque toutes les notifications
 * de l'utilisateur comme lues.
 */
export const markAllNotificationsAsRead = async (userId) => {
  const [updatedCount] = await Notification.update(
    {
      lu: true,
      updated_at: new Date(),
    },
    {
      where: {
        Id_users: userId,
        lu: false,
      },
    },
  );

  return {
    updatedCount,
  };
};

/**
 * Supprime une notification appartenant
 * à l'utilisateur connecté.
 */
export const deleteNotification = async (notificationId, userId) => {
  const notification = await getNotificationById(notificationId, userId);

  await notification.destroy();

  return notification;
};

/**
 * Crée une notification et tente
 * d'envoyer immédiatement une notification
 * push aux appareils enregistrés.
 *
 * articleId est facultatif et permet
 * de rattacher la notification à une annonce.
 */
export const createNotification = async ({
  userId,
  type,
  contenu,
  articleId = null,
}) => {
  if (!userId || !isValidUuid(userId)) {
    throw new Error("L'identifiant de l'utilisateur est invalide.");
  }

  if (!type || typeof type !== "string") {
    throw new Error("Le type de notification est requis.");
  }

  if (!contenu || typeof contenu !== "string") {
    throw new Error("Le contenu de la notification est requis.");
  }

  const cleanType = type.trim();

  const cleanContent = contenu.trim();

  if (!cleanType) {
    throw new Error("Le type de notification est requis.");
  }

  if (!cleanContent) {
    throw new Error("Le contenu de la notification est requis.");
  }

  if (
    articleId !== null &&
    articleId !== undefined &&
    !isValidUuid(articleId)
  ) {
    throw new Error("L'identifiant de l'article est invalide.");
  }

  const notification = await Notification.create({
    Id_users: userId,

    type: cleanType,

    contenu: cleanContent,

    lu: false,

    Id_articles: articleId || null,

    created_at: new Date(),

    updated_at: new Date(),
  });

  // Affichage immédiat dans l'app (pastilles, liste des notifications)
  emitToUsers([userId], "notification:new", notification);

  /*
   * Une erreur Web Push ne doit jamais
   * empêcher la création de la notification
   * en base.
   */
  try {
    await sendPushNotification({
      userId,
      notification,
    });
  } catch (pushError) {
    console.error("Erreur générale notification push :", pushError);
  }

  // En arrière-plan : une lenteur d'Apple ne retarde pas la réponse
  sendIosNotification({ userId, notification }).catch((error) => {
    console.error("Erreur notification iOS :", error?.message || error);
  });

  return notification;
};

/**
 * Envoie la même notification (base + push) à plusieurs utilisateurs.
 * Les doublons sont ignorés ; une erreur sur un destinataire
 * n'empêche pas les autres envois.
 */
export const notifyUsers = async (
  userIds,
  { type, contenu, articleId = null },
) => {
  const uniqueIds = [...new Set(userIds.filter(isValidUuid))];

  const results = await Promise.allSettled(
    uniqueIds.map((userId) =>
      createNotification({ userId, type, contenu, articleId }),
    ),
  );

  results
    .filter((result) => result.status === "rejected")
    .forEach((result) =>
      console.error("Erreur envoi notification :", result.reason),
    );
};
