import jwt from "jsonwebtoken";
import "dotenv/config";

import User from "../models/User.js";
import Role from "../models/Role.js";
import { readCookieHeader } from "../utils/authCookie.js";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const getSocketToken = (socket) => {
  // Cookie HttpOnly envoyé par le navigateur à l'ouverture du websocket
  const cookieToken = readCookieHeader(socket.handshake.headers?.cookie);

  if (cookieToken) {
    return cookieToken;
  }

  const authToken = socket.handshake.auth?.token;

  if (typeof authToken === "string" && authToken.trim()) {
    return authToken.trim();
  }

  const authorization = socket.handshake.headers?.authorization;

  if (typeof authorization === "string") {
    const [scheme, token] = authorization.trim().split(/\s+/);

    if (scheme?.toLowerCase() === "bearer" && token?.trim()) {
      return token.trim();
    }
  }

  return null;
};

const socketAuth = async (socket, next) => {
  try {
    const token = getSocketToken(socket);

    if (!token) {
      console.error("❌ Socket.IO : aucun token JWT reçu.", {
        socketId: socket.id,
        hasAuthorizationHeader: Boolean(
          socket.handshake.headers?.authorization,
        ),
      });

      return next(new Error("Authentification requise."));
    }

    if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
      console.error("❌ JWT_SECRET absent ou trop faible.");

      return next(new Error("Erreur d'authentification."));
    }

    let decoded;

    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET, {
        algorithms: ["HS256"],
      });
    } catch (error) {
      console.error(
        "❌ Socket.IO : JWT invalide ou expiré :",
        error?.message || error,
      );

      return next(new Error("Token invalide ou expiré."));
    }

    if (
      !decoded ||
      typeof decoded !== "object" ||
      typeof decoded.id !== "string" ||
      !UUID_REGEX.test(decoded.id)
    ) {
      console.error("❌ Socket.IO : payload JWT invalide :", decoded);

      return next(new Error("Token invalide."));
    }

    const user = await User.findByPk(decoded.id, {
      attributes: ["Id_users", "status"],
      include: [
        {
          model: Role,
          as: "role",
          attributes: ["Id_roles", "nom"],
          required: true,
        },
      ],
    });

    if (!user) {
      console.error(
        "❌ Socket.IO : utilisateur introuvable :",
        decoded.id,
      );

      return next(new Error("Utilisateur introuvable."));
    }

    if (user.status !== "active") {
      return next(
        new Error(
          user.status === "banned"
            ? "Votre compte a été banni."
            : "Votre compte est temporairement suspendu.",
        ),
      );
    }

    if (!user.role?.nom) {
      console.error(
        `❌ Rôle invalide pour l'utilisateur ${user.Id_users}.`,
      );

      return next(new Error("Compte utilisateur invalide."));
    }

    socket.user = Object.freeze({
      id: user.Id_users,
      Id_users: user.Id_users,
      role: user.role.nom,
      status: user.status,
    });

    console.log("✅ Socket.IO authentifié :", {
      socketId: socket.id,
      userId: user.Id_users,
      role: user.role.nom,
    });

    return next();
  } catch (error) {
    console.error(
      "❌ Erreur authentification Socket.IO :",
      error?.message || error,
    );

    return next(new Error("Erreur d'authentification."));
  }
};

export default socketAuth;