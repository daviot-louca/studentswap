import { io } from "socket.io-client";

let socket = null;

const getSocketUrl = () => {
  const configuredUrl =
    import.meta.env.VITE_SOCKET_URL || import.meta.env.VITE_API_URL;

  if (configuredUrl) {
    return configuredUrl.replace(/\/$/, "");
  }

  return "http://192.168.1.34:3000";
};

export function getSocket() {
  if (socket) {
    if (!socket.connected) {
      console.log("🔄 Socket existant mais déconnecté : reconnexion...");
      socket.connect();
    }

    return socket;
  }

  const token = localStorage.getItem("studentswap_token");

  console.log("🔑 Token Socket présent :", Boolean(token));

  if (!token) {
    console.error("❌ Aucun token JWT disponible pour Socket.IO");
    return null;
  }

  const socketUrl = getSocketUrl();

  console.log("🔌 Connexion Socket.IO vers :", socketUrl);
  console.log("📡 Transport Socket.IO : polling");

  socket = io(socketUrl, {
    auth: {
      token,
    },
    transports: ["polling"],
    upgrade: false,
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
