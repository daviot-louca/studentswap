import {
  getPushPublicKey,
  getUserPushSubscriptions,
  getPushSubscriptionById,
  savePushSubscription,
  deletePushSubscription,
  deletePushSubscriptionById,
} from "./pushSubscriptions.service.js";

import { pushSubscriptionSchema } from "./pushSubscriptions.schema.js";

export const getPublicKey = async (req, res, next) => {
  try {
    const publicKey = getPushPublicKey();

    return res.status(200).json({
      success: true,
      data: {
        publicKey,
      },
    });
  } catch (error) {
    return next(error);
  }
};

export const getPushSubscriptions = async (req, res, next) => {
  try {
    const userId = req.user?.Id_users;

    const subscriptions = await getUserPushSubscriptions(userId);

    return res.status(200).json({
      success: true,
      data: subscriptions,
    });
  } catch (error) {
    return next(error);
  }
};

export const getPushSubscription = async (req, res, next) => {
  try {
    const userId = req.user?.Id_users;
    const subscriptionId = req.params.id;

    const subscription = await getPushSubscriptionById({
      userId,
      subscriptionId,
    });

    return res.status(200).json({
      success: true,
      data: subscription,
    });
  } catch (error) {
    return next(error);
  }
};

export const subscribeToPush = async (req, res, next) => {
  try {
    const userId = req.user?.Id_users;

    if (!userId) {
      const error = new Error("Utilisateur non authentifié.");
      error.statusCode = 401;
      throw error;
    }

    console.log("[Push] Utilisateur authentifié :", userId);

    console.log(
      "[Push] Données reçues :",
      JSON.stringify(req.body, null, 2),
    );

    const parsed = pushSubscriptionSchema.safeParse(req.body);

    if (!parsed.success) {
      const validationErrors = parsed.error.flatten();

      console.error(
        "[Push] Validation abonnement échouée :",
        validationErrors,
      );

      return res.status(400).json({
        success: false,
        message: "Données d'abonnement push invalides.",
        errors: validationErrors,
      });
    }

    const { endpoint, keys } = parsed.data;

    const subscription = await savePushSubscription({
      userId,
      endpoint,
      p256dh: keys.p256dh,
      auth: keys.auth,
    });

    return res.status(201).json({
      success: true,
      message: "Abonnement aux notifications push enregistré.",
      data: subscription,
    });
  } catch (error) {
    console.error(
      "[Push] Erreur subscribeToPush :",
      error?.message || error,
    );

    return next(error);
  }
};

export const unsubscribeFromPush = async (req, res, next) => {
  try {
    const userId = req.user?.Id_users;

    if (!userId) {
      const error = new Error("Utilisateur non authentifié.");
      error.statusCode = 401;
      throw error;
    }

    const { endpoint } = req.body;

    const result = await deletePushSubscription({
      userId,
      endpoint,
    });

    return res.status(200).json({
      success: true,
      message: result.deleted
        ? "Abonnement push supprimé."
        : "Aucun abonnement push correspondant trouvé.",
      data: result,
    });
  } catch (error) {
    return next(error);
  }
};

export const deletePushSubscriptionController = async (
  req,
  res,
  next,
) => {
  try {
    const userId = req.user?.Id_users;
    const subscriptionId = req.params.id;

    const result = await deletePushSubscriptionById({
      userId,
      subscriptionId,
    });

    return res.status(200).json({
      success: true,
      message: "Abonnement push supprimé.",
      data: result,
    });
  } catch (error) {
    return next(error);
  }
};