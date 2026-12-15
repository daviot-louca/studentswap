import { io } from "socket.io-client";
import { getStoredUser } from "../../../app/providers/session.js";

let socket = null;

const getSocketUrl = () => {
  const configuredUrl =
    import.meta.env.VITE_SOCKET_URL || import.meta.env.VITE_API_URL;

  // En dev, Vite relaie /socket.io : même origine, le cookie est envoyé
  if (import.meta.env.DEV || !configuredUrl) {
    return window.location.origin;
  }

  return configuredUrl.replace(/\/$/, "");
};

export function getSocket() {
  if (socket) {
    if (!socket.connected) {
      console.log("🔄 Socket existant mais déconnecté : reconnexion...");
      socket.connect();
    }

    return socket;
  }

  // Le cookie HttpOnly part avec le handshake : il suffit d'être connecté
  if (!getStoredUser()) {
    return null;
  }

  const socketUrl = getSocketUrl();

  console.log("🔌 Connexion Socket.IO vers :", socketUrl);
  console.log("📡 Transport Socket.IO : websocket");

  socket = io(socketUrl, {
    // websocket uniquement : le backend tourne en cluster (plusieurs
    // instances), le polling exigerait que chaque requête retombe
    // sur la même instance
    transports: ["websocket"],
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    timeout: 10000,
    withCredentials: true,
  });

  socket.on("connect", () => {
    console.log("✅ Socket.IO connecté :", socket.id);
    console.log("🌐 Socket connected :", socket.connected);
    console.log(
      "📡 Transport utilisé :",
      socket.io.engine.transport.name,
    );
  });

  socket.on("disconnect", (reason) => {
    console.log("🔌 Socket.IO déconnecté :", reason);
  });

  socket.on("connect_error", (error) => {
    console.error("❌ Erreur connexion Socket.IO :", error.message);
    console.error("❌ Détails erreur Socket.IO :", error);
  });

  socket.on("joined_conversation", (payload) => {
    console.log("✅ Conversation rejointe :", payload);
  });

  socket.on("new_message", (payload) => {
    console.log("📨 new_message reçu dans le frontend :", payload);
  });

  socket.on("chat_error", (payload) => {
    console.error("❌ chat_error reçu dans le frontend :", payload);
  });

  return socket;
}

export function disconnectSocket() {
  if (!socket) {
    return;
  }

  console.log(
    "🔌 Déconnexion manuelle du Socket.IO :",
    socket.id,
  );

  socket.removeAllListeners();
  socket.disconnect();
  socket = null;
}

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    disconnectSocket();
  });
}
