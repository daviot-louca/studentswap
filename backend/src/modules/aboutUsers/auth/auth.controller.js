import {
  registerService,
  loginService,
  modifierMotDePasseService,
  getMeService,
} from "./auth.service.js";

const getSafeErrorResponse = (error) => {
  const statusCode = Number.isInteger(error?.statusCode)
    ? error.statusCode
    : 500;

  return {
    statusCode,
    message:
      statusCode >= 500
        ? "Erreur interne du serveur."
        : error?.message || "Une erreur est survenue.",
  };
};

export const registerController = async (req, res) => {
  try {
    const {
      prenom,
      nom,
      pseudo,
      email,
      password,
      Id_villes,
      termsAccepted,
      privacyAccepted,
      ageConfirmed,
    } = req.body;

    const user = await registerService({
      prenom,
      nom,
      pseudo,
      email,
      password,
      Id_villes,
      termsAccepted,
      privacyAccepted,
      ageConfirmed,
    });

    return res.status(201).json({
      success: true,
      message: "Utilisateur créé avec succès.",
      user,
    });
  } catch (error) {
    if (!error?.statusCode || error.statusCode >= 500) {
      console.error("Erreur inscription :", error?.message || error);
    }

    const { statusCode, message } = getSafeErrorResponse(error);

    return res.status(statusCode).json({
      success: false,
      error: message,
    });
  }
};

export const loginController = async (req, res) => {
  try {
    const { email, password } = req.body;

    const result = await loginService({
      email,
      password,
    });

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    if (!error?.statusCode || error.statusCode >= 500) {
      console.error("Erreur connexion :", error?.message || error);
    }

    const { statusCode, message } = getSafeErrorResponse(error);

    return res.status(statusCode).json({
      success: false,
      error: message,
    });
  }
};

export const modifierMotDePasseController = async (req, res) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({
        success: false,
        error: "Authentification requise.",
      });
    }

    const { oldPassword, newPassword } = req.body;

    const result = await modifierMotDePasseService({
      oldPassword,
      newPassword,
      id: req.user.id,
    });

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    if (!error?.statusCode || error.statusCode >= 500) {
      console.error(
        "Erreur modification mot de passe :",
        error?.message || error,
      );
    }

    const { statusCode, message } = getSafeErrorResponse(error);

    return res.status(statusCode).json({
      success: false,
      error: message,
    });
  }
};

export const getMeController = async (req, res) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({
        success: false,
        error: "Authentification requise.",
      });
    }

    const user = await getMeService(req.user.id);

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    if (!error?.statusCode || error.statusCode >= 500) {
      console.error("Erreur récupération profil :", error?.message || error);
    }

    const { statusCode, message } = getSafeErrorResponse(error);

    return res.status(statusCode).json({
      success: false,
      error: message,
    });
  }
};
