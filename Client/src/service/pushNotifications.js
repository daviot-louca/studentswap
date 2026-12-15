import client from "../app/api/api.js";

const PUSH_TIMEOUT = 10000;

const withTimeout = (promise, message, timeout = PUSH_TIMEOUT) => {
  let timeoutId;

  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = window.setTimeout(() => {
      reject(new Error(message));
    }, timeout);
  });

  return Promise.race([promise, timeoutPromise]).finally(() => {
    window.clearTimeout(timeoutId);
  });
};

const base64ToUint8Array = (base64String) => {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);

  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }

  return outputArray;
};

const getServiceWorkerRegistration = async () => {
  console.log("[Push] Vérification du Service Worker...");

  if (!("serviceWorker" in navigator)) {
    throw new Error(
      "Les Service Workers ne sont pas supportés par ce navigateur.",
    );
  }

  const registration = await withTimeout(
    navigator.serviceWorker.ready,
    "Le Service Worker ne devient pas disponible. Vérifiez /sw.js et son enregistrement.",
  );

  if (!registration.pushManager) {
    throw new Error(
      "Les notifications push ne sont pas supportées par ce navigateur.",
    );
  }

  console.log("[Push] Service Worker prêt :", registration.scope);

  return registration;
};

export const getPushPublicKey = async () => {
  console.log("[Push] Récupération de la clé publique VAPID...");

  const response = await withTimeout(
    client.get("/push-subscriptions/public-key"),
    "Le serveur ne répond pas lors de la récupération de la clé VAPID.",
  );

  const publicKey = response.data?.data?.publicKey || response.data?.publicKey;

  if (!publicKey) {
    throw new Error("Clé publique VAPID introuvable.");
  }

  console.log("[Push] Clé publique VAPID récupérée.");

  return publicKey;
};

export const subscribeToPushNotifications = async () => {
  console.log("[Push] Début de l'activation des notifications...");

  if (!("Notification" in window)) {
    throw new Error(
      "Les notifications ne sont pas supportées par ce navigateur.",
    );
  }

  const registration = await getServiceWorkerRegistration();

  let permission = Notification.permission;

  console.log("[Push] Permission actuelle :", permission);

  if (permission === "default") {
    console.log("[Push] Demande de permission au navigateur...");

    permission = await withTimeout(
      Notification.requestPermission(),
      "La demande d'autorisation des notifications est restée bloquée.",
    );
  }

  console.log("[Push] Permission obtenue :", permission);

  if (permission !== "granted") {
    throw new Error("L'autorisation des notifications a été refusée.");
  }

  const publicKey = await getPushPublicKey();

  console.log("[Push] Vérification de l'abonnement existant...");

  let subscription = await withTimeout(
    registration.pushManager.getSubscription(),
    "Impossible de récupérer l'abonnement push existant.",
  );

  if (!subscription) {
    console.log("[Push] Aucun abonnement existant, création...");

    subscription = await withTimeout(
      registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: base64ToUint8Array(publicKey),
      }),
      "La création de l'abonnement push est restée bloquée.",
    );
  } else {
    console.log("[Push] Abonnement push existant trouvé.");
  }

  const subscriptionJson = subscription.toJSON();

  if (
    !subscriptionJson.endpoint ||
    !subscriptionJson.keys?.p256dh ||
    !subscriptionJson.keys?.auth
  ) {
    throw new Error("Abonnement push invalide ou incomplet.");
  }
  
  const payload = {
    endpoint: subscriptionJson.endpoint,
    keys: {
      p256dh: subscriptionJson.keys.p256dh,
      auth: subscriptionJson.keys.auth,
    },
  };
  
  console.log(
    "[Push] Payload envoyé au serveur :",
    payload,
  );
  
  await withTimeout(
    client.post(
      "/push-subscriptions",
      payload,
    ),
    "Le serveur ne répond pas lors de l'enregistrement de l'abonnement push.",
  );
  
  console.log("[Push] Activation des notifications terminée.");

  return subscription;
};

export const unsubscribeFromPushNotifications = async () => {
  console.log("[Push] Désactivation des notifications...");

  const registration =
    await getServiceWorkerRegistration();

  const subscription = await withTimeout(
    registration.pushManager.getSubscription(),
    "Impossible de récupérer l'abonnement push existant.",
  );

  if (!subscription) {
    console.log(
      "[Push] Aucun abonnement push à supprimer.",
    );

    return true;
  }

  const endpoint = subscription.endpoint;

  /*
   * IMPORTANT :
   * On désabonne d'abord le navigateur.
   * Ainsi, même si le serveur rencontre une erreur,
   * le navigateur ne recevra plus les notifications.
   */

  console.log(
    "[Push] Désabonnement du navigateur...",
  );

  const unsubscribed = await withTimeout(
    subscription.unsubscribe(),
    "La désactivation de l'abonnement push est restée bloquée.",
  );

  console.log(
    "[Push] Désabonnement navigateur :",
    unsubscribed,
  );

  /*
   * Ensuite, on supprime l'abonnement de la base.
   */

  try {
    console.log(
      "[Push] Suppression de l'abonnement côté serveur...",
    );

    await withTimeout(
      client.delete("/push-subscriptions", {
        data: {
          endpoint,
        },
      }),
      "Le serveur ne répond pas lors de la suppression de l'abonnement push.",
    );

    console.log(
      "[Push] Abonnement supprimé côté serveur.",
    );
  } catch (error) {
    /*
     * Le navigateur est déjà désabonné.
     * On ne considère donc pas la désactivation comme échouée.
     */

    console.error(
      "[Push] Erreur suppression côté serveur :",
      error?.response?.data || error,
    );

    console.warn(
      "[Push] Le navigateur est désabonné malgré l'erreur serveur.",
    );
  }

  console.log(
    "[Push] Notifications désactivées.",
  );

  return true;
};

export const isPushSubscribed = async () => {
  if (!("serviceWorker" in navigator)) {
    return false;
  }

  if (!("PushManager" in window)) {
    return false;
  }

  try {
    const registration = await withTimeout(
      navigator.serviceWorker.ready,
      "Le Service Worker ne devient pas disponible.",
    );

    const subscription = await withTimeout(
      registration.pushManager.getSubscription(),
      "Impossible de vérifier l'abonnement push.",
    );

    return Boolean(subscription);
  } catch (error) {
    console.error("Erreur vérification abonnement push :", error);

    return false;
  }
};
