import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Role from "../models/Role.js";

const AuthMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return res.status(401).json({
        success: false,
        error: "Authentification requise.",
      });
    }

    const [scheme, token] = authHeader.trim().split(/\s+/);

    if (scheme?.toLowerCase() !== "bearer" || !token?.trim()) {
      return res.status(401).json({
        success: false,
        error: "Token d'authentification invalide.",
      });
    }

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET n'est pas configuré.");

      return res.status(500).json({
        success: false,
        error: "Configuration serveur invalide.",
      });
    }

    const decoded = jwt.verify(token.trim(), process.env.JWT_SECRET, {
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

    const user = await User.findByPk(decoded.id.trim(), {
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

export default AuthMiddleware;