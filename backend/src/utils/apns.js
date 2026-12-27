import fs from "fs";
import http2 from "http2";
import jwt from "jsonwebtoken";

/*
 * Notifications push iOS (Apple Push Notification service), sans dépendance.
 *
 * .env :
 *   APNS_KEY_PATH   chemin du fichier AuthKey_XXXXXXXXXX.p8 (hors du dépôt)
 *   APNS_KEY_ID     identifiant de la clé (10 caractères)
 *   APNS_TEAM_ID    identifiant d'équipe Apple Developer (10 caractères)
 *   APNS_BUNDLE_ID  identifiant de l'app (fr.swapply.app)
 */
const { APNS_KEY_PATH, APNS_KEY_ID, APNS_TEAM_ID } = process.env;
const BUNDLE_ID = process.env.APNS_BUNDLE_ID || "fr.swapply.app";

const HOSTS = {
  production: "https://api.push.apple.com",
  sandbox: "https://api.sandbox.push.apple.com",
};

const REQUEST_TIMEOUT = 10 * 1000;
// Apple refuse un jeton de plus d'une heure, et un renouvellement trop fréquent
const TOKEN_TTL = 50 * 60 * 1000;

let privateKey = null;

if (APNS_KEY_PATH && APNS_KEY_ID && APNS_TEAM_ID) {
  try {
    privateKey = fs.readFileSync(APNS_KEY_PATH, "utf8");
  } catch (error) {
    console.error("Clé APNs illisible :", error.message);
  }
}

export const apnsConfigured = Boolean(privateKey);

let providerToken = { value: null, createdAt: 0 };

const getProviderToken = () => {
  if (Date.now() - providerToken.createdAt > TOKEN_TTL) {
    providerToken = {
      value: jwt.sign({}, privateKey, {
        algorithm: "ES256",
        issuer: APNS_TEAM_ID,
        keyid: APNS_KEY_ID,
      }),
      createdAt: Date.now(),
    };
  }

  return providerToken.value;
};

const sessions = new Map();

const getSession = (host) => {
  const current = sessions.get(host);

  if (current && !current.closed && !current.destroyed) {
    return current;
  }

  const session = http2.connect(host);
  const forget = () => {
    if (sessions.get(host) === session) {
      sessions.delete(host);
    }
  };

  session.on("error", (error) => {
    console.error("Connexion APNs :", error.message);
    forget();
  });
  session.on("goaway", forget);
  session.on("close", forget);
  // Une connexion inactive n'empêche pas l'arrêt du serveur
  session.unref();
  sessions.set(host, session);

  return session;
};

/*
 * Envoie une notification à un appareil.
 * Retourne { status, reason } ; status 0 si Apple n'a pas répondu.
 */
export const sendApns = ({ token, environnement, payload }) =>
  new Promise((resolve) => {
    let request;

    try {
      request = getSession(HOSTS[environnement] || HOSTS.production).request({
        ":method": "POST",
        ":path": `/3/device/${token}`,
        authorization: `bearer ${getProviderToken()}`,
        "apns-topic": BUNDLE_ID,
        "apns-push-type": "alert",
        "apns-priority": "10",
      });
    } catch (error) {
      resolve({ status: 0, reason: error.message });
      return;
    }

    let status = 0;
    let body = "";

    request.setEncoding("utf8");
    request.setTimeout(REQUEST_TIMEOUT, () => request.close(http2.constants.NGHTTP2_CANCEL));
    request.on("response", (headers) => {
      status = headers[":status"];
    });
    request.on("data", (chunk) => {
      body += chunk;
    });
    request.on("error", (error) => resolve({ status: 0, reason: error.message }));
    request.on("close", () => {
      let reason = null;

      try {
        reason = body ? JSON.parse(body).reason : null;
      } catch {
        reason = body;
      }

      resolve({ status, reason });
    });
    request.end(JSON.stringify(payload));
  });

// L'appareil n'existe plus (app supprimée) ou le jeton est faux
export const isDeadToken = ({ status, reason }) =>
  status === 410 || (status === 400 && ["BadDeviceToken", "DeviceTokenNotForTopic"].includes(reason));
