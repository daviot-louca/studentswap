import "dotenv/config";
import http from "http";
import { Server } from "socket.io";
import { createAdapter } from "@socket.io/postgres-adapter";
import pg from "pg";

import app from "./app.js";
import { connectDatabase } from "./config/database.js";
import socketAuth from "./chats/socket.auth.js";
import conversationSocket from "./chats/conversation.socket.js";
import { setIO, userRoom } from "./chats/io.js";
import { startDataRetentionJob } from "./jobs/dataRetention.job.js";
import { startRendezVousJob } from "./jobs/rendezVous.job.js";

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "0.0.0.0";

const allowedOrigins = [
  process.env.FRONTEND_URL,
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://192.168.1.34:5173",
  "https://swapply.loucadaviot.fr"
]
  .flatMap((value) => (value ? value.split(",") : []))
  .map((origin) => origin.trim().replace(/\/$/, ""))
  .filter(Boolean);

const uniqueAllowedOrigins = [...new Set(allowedOrigins)];

console.log(
  "🌐 Origines Socket.IO autorisées :",
  uniqueAllowedOrigins,
);

const httpServer = http.createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: uniqueAllowedOrigins,
    methods: ["GET", "POST"],
    credentials: true,
  },

  transports: ["polling", "websocket"],

  allowEIO3: false,

  maxHttpBufferSize: 1e6,
});

/*
 * Mode cluster (PM2, une instance par CPU) : l'adaptateur Postgres relaie
 * les événements Socket.IO entre les instances (LISTEN/NOTIFY), pour qu'un
 * message émis par une instance atteigne les clients connectés à l'autre.
 */
const adapterPool = new pg.Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: Number(process.env.DB_PORT),
  max: 2,
});

adapterPool.on("error", (error) => {
  console.error("❌ Erreur Postgres (adaptateur Socket.IO) :", error?.message || error);
});

io.adapter(createAdapter(adapterPool));

setIO(io);

io.use(socketAuth);

io.on("connection", (socket) => {
  const RATE_WINDOW_MS = 10_000;
  const MAX_EVENTS_PER_WINDOW = 100;

  let eventCount = 0;
  let windowStartedAt = Date.now();
  let rateLimited = false;

  console.log("🔌 Socket.IO connecté :", socket.id);

  // Middleware de paquets : contrairement à onAny, il bloque réellement
  // l'événement (le gestionnaire n'est pas appelé sans next()).
  socket.use(([event], next) => {
    const now = Date.now();

    if (now - windowStartedAt >= RATE_WINDOW_MS) {
      windowStartedAt = now;
      eventCount = 0;
      rateLimited = false;
    }

    eventCount += 1;

    if (eventCount > MAX_EVENTS_PER_WINDOW) {
      if (!rateLimited) {
        rateLimited = true;

        console.warn(
          `⚠️ Rate limit Socket.IO atteint : ${socket.id}`,
        );
      }

      // Événement ignoré
      return;
    }

    if (process.env.NODE_ENV !== "production") {
      console.log(`📡 Événement Socket.IO : ${event}`);
    }

    next();
  });

  // Room personnelle : notifications, messages et échanges en temps réel,
  // rejointe à chaque (re)connexion
  socket.join(userRoom(socket.user.id));

  conversationSocket(io, socket);

  socket.on("disconnect", (reason) => {
    console.log(
      `🔌 Socket.IO déconnecté : ${socket.id} — ${reason}`,
    );
  });
});

const startServer = async () => {
  try {
    await connectDatabase();

    await adapterPool.query(`
      CREATE TABLE IF NOT EXISTS socket_io_attachments (
        id          bigserial UNIQUE,
        created_at  timestamptz DEFAULT NOW(),
        payload     bytea
      );
    `);

    // Durées de conservation RGPD
    // En cluster, la tâche ne tourne que sur la première instance
    if (!process.env.NODE_APP_INSTANCE || process.env.NODE_APP_INSTANCE === "0") {
      startDataRetentionJob();
      startRendezVousJob();
    }

    httpServer.listen(PORT, HOST, () => {
      console.log(
        `🚀 Swapply API démarrée sur ${HOST}:${PORT}`,
      );

      console.log("🔌 Socket.IO actif");
    });
  } catch (error) {
    console.error(
      "❌ Impossible de démarrer Swapply :",
      error?.message || error,
    );

    process.exit(1);
  }
};

const shutdown = (signal) => {
  console.log(`🛑 Arrêt du serveur (${signal})...`);

  io.close();

  httpServer.close((error) => {
    if (error) {
      console.error(
        "❌ Erreur pendant l'arrêt du serveur :",
        error?.message || error,
      );

      process.exit(1);
    }

    process.exit(0);
  });
};

process.on("SIGTERM", () => {
  shutdown("SIGTERM");
});

process.on("SIGINT", () => {
  shutdown("SIGINT");
});

process.on("unhandledRejection", (reason) => {
  console.error(
    "❌ Promise rejetée non gérée :",
    reason,
  );
});

process.on("uncaughtException", (error) => {
  console.error(
    "❌ Exception non gérée :",
    error?.message || error,
  );

  shutdown("uncaughtException");
});

startServer();