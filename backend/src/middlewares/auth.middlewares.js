import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Role from "../models/Role.js";
import { clearAuthCookie, getRequestToken } from "../utils/authCookie.js";

/*
 * Cache du statut et du rôle de l'utilisateur (30 s) : évite une requête
 * SQL à chaque appel de l'API. Un bannissement ou une suppression faits
 * sur une autre instance du cluster s'appliquent donc au plus 30 s après.
 */
const AUTH_CACHE_TTL = 30 * 1000;
const AUTH_CACHE_MAX = 10000;
const authCache = new Map();

export const clearAuthCache = (userId) => {
  authCache.delete(String(userId));
};

const AuthMiddleware = async (req, res, next) => {
  try {
    const token = getRequestToken(req);

    if (!token) {
      return res.status(401).json({
        success: false,
        error: "Authentification requise.",
      });
    }

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET n'est pas configuré.");

      return res.status(500).json({
        success: false,
        error: "Configuration serveur invalide.",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });

    if (
      !decoded ||
      typeof decoded !== "object" ||
      typeof decoded.id !== "string" ||
      !decoded.id.trim()
    ) {
      return res.status(401).json({
        success: false,
        error: "Token d'authentification invalide.",
      });
    }

    const userId = decoded.id.trim();
    const cached = authCache.get(userId);

    let user =
      cached && cached.expiresAt > Date.now()
        ? cached.user
        : null;

    if (!user) {
      const found = await User.findByPk(userId, {
        attributes: ["Id_users", "status", "Id_roles"],

        include: [
          {
            model: Role,
            as: "role",
            attributes: ["Id_roles", "nom"],
            required: true,
          },
        ],
      });

      if (found) {
        user = {
          Id_users: found.Id_users,
          status: found.status,
          role: found.role ? { nom: found.role.nom } : null,
        };

        if (authCache.size > AUTH_CACHE_MAX) {
          authCache.clear();
        }

        authCache.set(userId, {
          user,
          expiresAt: Date.now() + AUTH_CACHE_TTL,
        });
      }
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        error: "Utilisateur introuvable.",
      });
    }

    if (user.status !== "active") {
      if (user.status === "banned") {
        return res.status(403).json({
          success: false,
          error: "Votre compte a été banni.",
        });
      }

      return res.status(403).json({
        success: false,
        error: "Votre compte est temporairement suspendu.",
      });
    }

    if (!user.role?.nom) {
      console.error(
        `Rôle invalide pour l'utilisateur ${user.Id_users}`,
      );

      return res.status(403).json({
        success: false,
        error: "Compte utilisateur invalide.",
      });
    }

    /*
     * On expose les deux formats pour rester compatible
     * avec les anciens contrôleurs :
     *
     * req.user.id
     * req.user.Id_users
     */
    req.user = Object.freeze({
      Id_users: user.Id_users,
      id: user.Id_users,
      role: user.role.nom,
      status: user.status,
    });

    return next();
  } catch (error) {
    if (error?.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        error: "Le token a expiré.",
      });
    }

    if (
      error?.name === "JsonWebTokenError" ||
      error?.name === "NotBeforeError"
    ) {
      return res.status(401).json({
        success: false,
        error: "Token invalide.",
      });
    }

    console.error(
      "Erreur middleware auth :",
      error?.message || error,
    );

    return res.status(500).json({
      success: false,
      error: "Erreur interne du serveur.",
    });
  }
};

/*
 * Authentification facultative (pages consultables sans compte :
 * swipe, détail d'un article, listes de catégories…).
 * Sans jeton : req.user reste vide et la requête continue.
 * Avec jeton : même vérification que AuthMiddleware.
 */
export const optionalAuth = (req, res, next) => {
  const token = getRequestToken(req);

  if (!token) {
    req.user = null;
    return next();
  }

  // Cookie expiré ou invalide : on l'efface et la page reste
  // consultable sans compte au lieu de renvoyer 401
  try {
    jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
  } catch {
    clearAuthCookie(res);
    req.user = null;
    return next();
  }

  return AuthMiddleware(req, res, next);
};

export default AuthMiddleware;