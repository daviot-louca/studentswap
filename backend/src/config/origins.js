import "dotenv/config";

/**
 * Liste unique des origines autorisées (CORS API, fichiers /uploads, Socket.IO).
 *
 * - FRONTEND_URL peut contenir plusieurs URL séparées par des virgules.
 * - Le domaine de production Swapply est toujours autorisé.
 * - L'ancien domaine StudentSwap reste autorisé pendant la transition
 *   (il redirige vers swapply.loucadaviot.fr côté Nginx).
 */
const PRODUCTION_ORIGINS = [
  "https://swapply.loucadaviot.fr",
  "https://studentswap.loucadaviot.fr",
];

const DEV_ORIGINS = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://192.168.1.34:5173",
];

const normalize = (value) => value.trim().replace(/\/$/, "");

const fromEnv = (process.env.FRONTEND_URL || "")
  .split(",")
  .map(normalize)
  .filter(Boolean);

export const allowedOrigins = [
  ...new Set([...fromEnv, ...PRODUCTION_ORIGINS, ...DEV_ORIGINS].map(normalize)),
];

export const isAllowedOrigin = (origin) =>
  Boolean(origin) && allowedOrigins.includes(normalize(origin));
