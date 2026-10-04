import client from "../app/api/api.js";

const PUSH_TIMEOUT = 10000;
const SERVICE_WORKER_PATH = "/sw.js";

const withTimeout = (
  promise,
  message,
  timeout = PUSH_TIMEOUT,
) => {
  let timeoutId;

  const timeoutPromise = new Promise(
    (_, reject) => {
      timeoutId = window.setTimeout(() => {
        reject(new Error(message));
      }, timeout);
    },
  );

  return Promise.race([
    promise,
    timeoutPromise,
  ]).finally(() => {
    window.clearTimeout(timeoutId);
  });
};

const base64ToUint8Array = (base64String) => {
  if (
    typeof base64String !== "string" ||
    !base64String.trim()
  ) {
    throw new Error(
      "Clé publique VAPID invalide.",
    );
  }

  const normalized = base64String.trim();

  const padding = "=".repeat(
    (4 - (normalized.length % 4)) % 4,
  );

  const base64 = (
    normalized + padding
  )
    .replace(/-/g, "+")
    .replace(/_/g, "/");

  let rawData;

  try {
    rawData = window.atob(base64);
  } catch {
    throw new Error(
      "La clé publique VAPID est mal formée.",
    );
  }

  const outputArray = new Uint8Array(
    rawData.length,
  );

  for (
    let i = 0;
    i < rawData.length;
    i += 1
  ) {
    outputArray[i] =
      rawData.charCodeAt(i);
  }

  return outputArray;
};

const isSecurePushContext = () => {
  if (window.isSecureContext) {
    return true;
  }

  const hostname =
    window.location.hostname;

  return (
    hostname === "localhost" ||
    hostname === "127.0.0.1"
  );
};

const getServiceWorkerRegistration =
  async () => {
    console.log(
      "[Push] Vérification du Service Worker...",
    );

    if (!("serviceWorker" in navigator)) {
      throw new Error(
        "Les Service Workers ne sont pas supportés par ce navigateur.",
      );
    }

    if (!isSecurePushContext()) {
      throw new Error(
        "Les notifications push nécessitent HTTPS sur cet appareil. Utilisez HTTPS ou localhost.",
      );
    }

    const registration =
      await withTimeout(
        navigator.serviceWorker.ready,
        `Le Service Worker ${SERVICE_WORKER_PATH} ne devient pas disponible.`,
      );

    if (!registration.active) {
      throw new Error(
        "Le Service Worker n'est pas encore actif.",
      );
    }

    if (!("PushManager" in window)) {
      throw new Error(
        "Les notifications push ne sont pas supportées par ce navigateur.",
      );
    }

    console.log(
      "[Push] Service Worker prêt :",
      registration.scope,
    );

    return registration;
  };

export const getPushPublicKey =
  async () => {
    console.log(
      "[Push] Récupération de la clé publique VAPID...",
    );

    const response =
      await withTimeout(
        client.get(
          "/push-subscriptions/public-key",
        ),
        "Le serveur ne répond pas lors de la récupération de la clé VAPID.",
      );

    const publicKey =
      response.data?.data?.publicKey ||
      response.data?.publicKey;

    if (!publicKey) {
      throw new Error(
        "Clé publique VAPID introuvable.",
      );
    }

    console.log(
      "[Push] Clé publique VAPID récupérée.",
    );

    return publicKey;
  };

export const subscribeToPushNotifications =
  async () => {
    console.log(
      "[Push] Début de l'activation des notifications...",
    );

    if (!("Notification" in window)) {
      throw new Error(
        "Les notifications ne sont pas supportées par ce navigateur.",
      );
    }

    const registration =
      await getServiceWorkerRegistration();

    let permission =
      Notification.permission;

    console.log(
      "[Push] Permission actuelle :",
      permission,
    );

    if (permission === "default") {
      console.log(
        "[Push] Demande de permission au navigateur...",
      );

      permission =
        await withTimeout(
          Notification.requestPermission(),
          "La demande d'autorisation des notifications est restée bloquée.",
        );
    }

    console.log(
      "[Push] Permission obtenue :",
      permission,
    );

    if (permission !== "granted") {
      throw new Error(
        permission === "denied"
          ? "L'autorisation des notifications a été refusée. Réactivez-la dans les paramètres du navigateur."
          : "L'autorisation des notifications n'a pas été accordée.",
      );
    }

    const publicKey =
      await getPushPublicKey();

    const applicationServerKey =
      base64ToUint8Array(
        publicKey,
      );

    console.log(
      "[Push] Vérification de l'abonnement existant...",
    );

    let subscription =
      await withTimeout(
        registration.pushManager.getSubscription(),
        "Impossible de récupérer l'abonnement push existant.",
      );

    if (!subscription) {
      console.log(
        "[Push] Aucun abonnement existant, création...",
      );

      subscription =
        await withTimeout(
          registration.pushManager.subscribe(
            {
              userVisibleOnly: true,
              applicationServerKey,
            },
          ),
          "La création de l'abonnement push est restée bloquée.",
        );
    } else {
      console.log(
        "[Push] Abonnement push existant trouvé.",
      );
    }

    const subscriptionJson =
      subscription.toJSON();

    const endpoint =
      subscriptionJson?.endpoint;

    const p256dh =
      subscriptionJson?.keys?.p256dh;

    const auth =
      subscriptionJson?.keys?.auth;

    if (
      !endpoint ||
      !p256dh ||
      !auth
    ) {
      throw new Error(
        "Abonnement push invalide ou incomplet.",
      );
    }

    const payload = {
      endpoint,
      keys: {
        p256dh,
        auth,
      },
    };

    console.log(
      "[Push] Enregistrement de l'abonnement auprès du serveur...",
    );

    await withTimeout(
      client.post(
        "/push-subscriptions",
        payload,
      ),
      "Le serveur ne répond pas lors de l'enregistrement de l'abonnement push.",
    );

    console.log(
      "[Push] Activation des notifications terminée.",
    );

    return subscription;
  };

export const unsubscribeFromPushNotifications =
  async () => {
    console.log(
      "[Push] Désactivation des notifications...",
    );

    const registration =
      await getServiceWorkerRegistration();

    const subscription =
      await withTimeout(
        registration.pushManager.getSubscription(),
        "Impossible de récupérer l'abonnement push existant.",
      );

    if (!subscription) {
      console.log(
        "[Push] Aucun abonnement push à supprimer.",
      );

      return false;
    }

    const endpoint =
      subscription.endpoint;

    await withTimeout(
      client.delete(
        "/push-subscriptions",
        {
          data: {
            endpoint,
          },
        },
      ),
      "Le serveur ne répond pas lors de la suppression de l'abonnement push.",
    );

    await withTimeout(
      subscription.unsubscribe(),
      "La désactivation de l'abonnement push est restée bloquée.",
    );

    console.log(
      "[Push] Notifications désactivées.",
    );

    return true;
  };

export const isPushSubscribed =
  async () => {
    if (
      !("serviceWorker" in navigator)
    ) {
      return false;
    }

    if (!("PushManager" in window)) {
      return false;
    }

    if (!isSecurePushContext()) {
      return false;
    }

    try {
      const registration =
        await withTimeout(
          navigator.serviceWorker.ready,
          "Le Service Worker ne devient pas disponible.",
        );

      const subscription =
        await withTimeout(
          registration.pushManager.getSubscription(),
          "Impossible de vérifier l'abonnement push.",
        );

      return Boolean(subscription);
    } catch (error) {
      console.error(
        "[Push] Erreur vérification abonnement push :",
        error,
      );

      return false;
    }
  };