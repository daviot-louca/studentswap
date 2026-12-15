import { AUTH_COOKIE } from "../utils/authCookie.js";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/*
 * Protection CSRF du cookie de session.
 * Une requête qui modifie des données avec le cookie doit porter
 * l'en-tête X-Requested-With: Swapply. Un autre site ne peut pas
 * l'ajouter : le CORS refuse l'en-tête depuis une origine inconnue.
 */
const csrfMiddleware = (req, res, next) => {
  if (SAFE_METHODS.has(req.method) || !req.cookies?.[AUTH_COOKIE]) {
    return next();
  }

  if (req.headers["x-requested-with"] !== "Swapply") {
    return res.status(403).json({
      success: false,
      error: "Requête refusée.",
    });
  }

  return next();
};

export default csrfMiddleware;
