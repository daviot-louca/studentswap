import "dotenv/config";
import http from "http";
import { Server } from "socket.io";

import app from "../app.js";
import { connectDatabase } from "../config/database.js";
import socketAuth from "./socket.auth.js";
import conversationSocket from "./conversation.socket.js";

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "0.0.0.0";

const allowedOrigins = [
  process.env.FRONTEND_URL,
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://192.168.1.34:5173",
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

io.use(socketAuth);

io.on("connection", (socket) => {
  const RATE_WINDOW_MS = 10_000;
  const MAX_EVENTS_PER_WINDOW = 100;

  let eventCount = 0;
  let windowStartedAt = Date.now();
  let rateLimited = false;

  console.log("🔌 Socket.IO connecté :", socket.id);

  socket.onAny((event) => {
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

      return;
    }

    if (process.env.NODE_ENV !== "production") {
      console.log(`📡 Événement Socket.IO : ${event}`);
    }
  });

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

    httpServer.listen(PORT, HOST, () => {
      console.log(
        `🚀 Socket server démarré sur ${HOST}:${PORT}`,
      );

      console.log("🔌 Socket.IO actif");
    });
  } catch (error) {
    console.error(
      "❌ Impossible de démarrer Socket.IO :",
      error?.message || error,
    );

    process.exit(1);
  }
};

const shutdown = (signal) => {
  console.log(
    `🛑 Arrêt du serveur Socket.IO (${signal})...`,
  );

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