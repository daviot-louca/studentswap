import { UserPushSubscription } from "../../../models/index.js";

export const getPushPublicKey = () => {
  const publicKey = process.env.VAPID_PUBLIC_KEY;

  if (!publicKey) {
    const error = new Error(
      "Clé publique VAPID non configurée.",
    );

    error.statusCode = 500;

    throw error;
  }

  return publicKey;
};

export const getUserPushSubscriptions = async (userId) => {
  if (!userId) {
    const error = new Error(
      "Utilisateur non authentifié.",
    );

    error.statusCode = 401;

    throw error;
  }

  return UserPushSubscription.findAll({
    where: {
      Id_users: userId,
    },

    attributes: [
      "Id_user_push_subscriptions",
      "endpoint",
      "created_at",
      "updated_at",
    ],

    order: [["created_at", "DESC"]],
  });
};

export const getPushSubscriptionById = async ({
  userId,
  subscriptionId,
}) => {
  if (!userId) {
    const error = new Error(
      "Utilisateur non authentifié.",
    );

    error.statusCode = 401;

    throw error;
  }

  const subscription = await UserPushSubscription.findOne({
    where: {
      Id_user_push_subscriptions: subscriptionId,
      Id_users: userId,
    },
  });

  if (!subscription) {
    const error = new Error(
      "Abonnement push introuvable.",
    );

    error.statusCode = 404;

    throw error;
  }

  return subscription;
};

export const savePushSubscription = async ({
  userId,
  endpoint,
  p256dh,
  auth,
}) => {
  if (!userId) {
    const error = new Error(
      "Utilisateur non authentifié.",
    );

    error.statusCode = 401;

    throw error;
  }

  if (!endpoint || !p256dh || !auth) {
    const error = new Error(
      "Données d'abonnement push incomplètes.",
    );

    error.statusCode = 400;

    throw error;
  }

  const existingSubscription =
    await UserPushSubscription.findOne({
      where: {
        endpoint,
      },
    });

  if (existingSubscription) {
    await existingSubscription.update({
      Id_users: userId,
      p256dh,
      auth,
      updated_at: new Date(),
    });

    return existingSubscription;
  }

  return UserPushSubscription.create({
    Id_users: userId,
    endpoint,
    p256dh,
    auth,
    created_at: new Date(),
    updated_at: new Date(),
  });
};

export const deletePushSubscription = async ({
  userId,
  endpoint,
}) => {
  if (!userId) {
    const error = new Error(
      "Utilisateur non authentifié.",
    );

    error.statusCode = 401;

    throw error;
  }

  const subscription = await UserPushSubscription.findOne({
    where: {
      Id_users: userId,
      endpoint,
    },
  });

  if (!subscription) {
    return {
      deleted: false,
    };
  }

  await subscription.destroy();

  return {
    deleted: true,
  };
};

export const deletePushSubscriptionById = async ({
  userId,
  subscriptionId,
}) => {
  if (!userId) {
    const error = new Error(
      "Utilisateur non authentifié.",
    );

    error.statusCode = 401;

    throw error;
  }

  const subscription = await UserPushSubscription.findOne({
    where: {
      Id_user_push_subscriptions: subscriptionId,
      Id_users: userId,
    },
  });

  if (!subscription) {
    const error = new Error(
      "Abonnement push introuvable.",
    );

    error.statusCode = 404;

    throw error;
  }

  await subscription.destroy();

  return {
    deleted: true,
  };
};