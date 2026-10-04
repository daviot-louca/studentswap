const adminMiddleware = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: "Authentification requise.",
    });
  }

  if (typeof req.user !== "object" || !req.user.id) {
    return res.status(401).json({
      success: false,
      error: "Identité utilisateur invalide.",
    });
  }

  if (req.user.status !== "active") {
    return res.status(403).json({
      success: false,
      error: "Compte utilisateur inactif.",
    });
  }

  if (req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      error: "Accès réservé aux administrateurs.",
    });
  }

  return next();
};

export default adminMiddleware;
