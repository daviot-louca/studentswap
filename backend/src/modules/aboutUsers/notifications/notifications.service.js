import webpush from "web-push";

import { Notification, UserPushSubscription } from "../../../models/index.js";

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
    title: "StudentSwap",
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

  return notification;
};
