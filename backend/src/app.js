import express from "express";
import helmet from "helmet";
import rateLimit, { ipKeyGenerator } from "express-rate-limit";
import jwt from "jsonwebtoken";
import path from "path";
import cookieParser from "cookie-parser";
import corsMiddleware from "./config/cors.js";
import { perInstance } from "./config/rateLimit.js";
import { getRequestToken } from "./utils/authCookie.js";
import csrfMiddleware from "./middlewares/csrf.middlewares.js";

import routes from "./routes/index.routes.js";
import ogPreviewRoutes from "./modules/ogPreview/ogPreview.routes.js";

import notFoundMiddleware from "./middlewares/notFound.middlewares.js";
import errorMiddleware from "./middlewares/error.middlewares.js";

const app = express();

// Derrière nginx : la vraie IP du client vient de X-Forwarded-For.
// Sans ça, le rate limit compte tous les utilisateurs comme une seule IP.
app.set("trust proxy", 1);

app.disable("x-powered-by");

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  }),
);

app.use(corsMiddleware);

app.use(cookieParser());

/*
 * Limite comptée par utilisateur connecté (et par IP sinon) :
 * les étudiants derrière le même wifi de campus partagent une IP
 * mais gardent chacun leur propre quota.
 * Le jeton est vérifié (signature) pour qu'un faux jeton ne puisse
 * pas servir à obtenir des quotas illimités.
 */
const getRateLimitKey = (req) => {
  const token = getRequestToken(req);

  if (token && process.env.JWT_SECRET) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET, {
        algorithms: ["HS256"],
      });

      if (typeof decoded?.id === "string" && decoded.id.trim()) {
        return `user:${decoded.id.trim()}`;
      }
    } catch {
      // Jeton invalide ou expiré : on compte par IP
    }
  }

  return `ip:${ipKeyGenerator(req.ip)}`;
};

const RATE_LIMIT_ALLOWLIST = (process.env.RATE_LIMIT_ALLOWLIST || "")
  .split(",")
  .map((ip) => ip.trim())
  .filter(Boolean);

/*
 * Quotas sur 15 minutes, dimensionnés pour 500 utilisateurs simultanés :
 * - utilisateur connecté : quota personnel ;
 * - visiteur non connecté : quota partagé par IP, assez large pour
 *   500 étudiants derrière la même IP de campus (~100 requêtes chacun).
 */
const USER_MAX_REQUESTS = 5000;
const IP_MAX_REQUESTS = 50000;

const apiLimiter = rateLimit({
  skip: (req) => RATE_LIMIT_ALLOWLIST.includes(req.ip),
  windowMs: 15 * 60 * 1000,
  keyGenerator: getRateLimitKey,
  max: (req) =>
    perInstance(
      getRateLimitKey(req).startsWith("user:")
        ? USER_MAX_REQUESTS
        : IP_MAX_REQUESTS,
    ),
  standardHeaders: true,
  legacyHeaders: false,

  handler: (req, res) => {
    return res.status(429).json({
      success: false,
      message: "Trop de requêtes. Réessayez plus tard.",
    });
  },
});

app.use(
  express.json({
    limit: "1mb",
    strict: true,
  }),
);

app.use(
  express.urlencoded({
    extended: false,
    limit: "1mb",
  }),
);

app.use(
  "/uploads",
  (req, res, next) => {
    const origin = req.headers.origin;

    const allowedOrigins = [
      process.env.FRONTEND_URL,
      "http://localhost:5173",
      "http://127.0.0.1:5173",
      "http://192.168.1.34:5173",
      "https://swapply.loucadaviot.fr"
    ]
      .flatMap((value) => (value ? value.split(",") : []))
      .map((value) => value.trim().replace(/\/$/, ""))
      .filter(Boolean);

    if (origin && allowedOrigins.includes(origin)) {
      res.setHeader(
        "Access-Control-Allow-Origin",
        origin,
      );
    }

    res.setHeader(
      "Cross-Origin-Resource-Policy",
      "cross-origin",
    );

    res.setHeader(
      "X-Content-Type-Options",
      "nosniff",
    );

    next();
  },

  express.static(
    path.resolve(
      process.cwd(),
      "uploads",
    ),
    {
      dotfiles: "deny",
      index: false,
      fallthrough: true,
      etag: true,
      maxAge: "1h",
    },
  ),
);

// Pages d'annonce avec balises Open Graph (nginx y envoie /articles/:id)
app.use("/og", ogPreviewRoutes);

app.use("/api", apiLimiter);

app.use("/api", csrfMiddleware);

app.use("/api", (req, res, next) => {
  res.setHeader(
    "Cache-Control",
    "no-store",
  );

  next();
});

app.get("/api/health", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Swapply API fonctionne",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api", routes);

app.use(notFoundMiddleware);

app.use(errorMiddleware);

export default app;
