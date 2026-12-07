import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import path from "path";
import corsMiddleware from "./config/cors.js";
import { isAllowedOrigin } from "./config/origins.js";

import routes from "./routes/index.routes.js";

import notFoundMiddleware from "./middlewares/notFound.middlewares.js";
import errorMiddleware from "./middlewares/error.middlewares.js";

const app = express();

app.disable("x-powered-by");

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  }),
);

app.use(corsMiddleware);

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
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

    if (isAllowedOrigin(origin)) {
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

app.use("/api", apiLimiter);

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