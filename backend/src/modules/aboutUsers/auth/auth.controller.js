import User from "../../../models/User.js";
import {
  registerService,
  loginService,
  modifierMotDePasseService,
  getMeService,
  signAuthToken,
  forgotPasswordService,
  resetPasswordService,
  verifyEmailService,
  resendVerificationService,
} from "./auth.service.js";
import { setAuthCookie, clearAuthCookie } from "../../../utils/authCookie.js";

const getSafeErrorResponse = (error) => {
  const statusCode = Number.isInteger(error?.statusCode)
    ? error.statusCode
    : 500;

  return {
    statusCode,
    code: statusCode < 500 ? error?.code : undefined,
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
      newsletterOptin,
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
      newsletterOptin,
    });

    return res.status(201).json({
      success: true,
      message:
        "Compte créé. Un email de confirmation vient d'être envoyé à ton adresse.",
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

    const { token, user } = await loginService({
      email,
      password,
    });

    // Le jeton part uniquement dans le cookie HttpOnly, jamais dans le JSON
    setAuthCookie(res, token);

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    if (!error?.statusCode || error.statusCode >= 500) {
      console.error("Erreur connexion :", error?.message || error);
    }

    const { statusCode, code, message } = getSafeErrorResponse(error);

    return res.status(statusCode).json({
      success: false,
      code,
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

    // Activité du compte : évite la purge des comptes "inactifs" (3 ans)
    // pour un utilisateur qui reste connecté sans jamais se reconnecter
    await User.update(
      { updated_at: new Date() },
      { where: { Id_users: req.user.id } },
    );

    // Nouveau cookie à chaque ouverture de l'app : prolonge la session
    setAuthCookie(res, signAuthToken(req.user.id));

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

export const logoutController = (req, res) => {
  clearAuthCookie(res);

  return res.status(200).json({
    success: true,
    message: "Déconnexion effectuée.",
  });
};

export const forgotPasswordController = async (req, res) => {
  try {
    await forgotPasswordService({ email: req.body.email });

    return res.status(200).json({
      success: true,
      message:
        "Si un compte existe avec cette adresse, un email de réinitialisation vient d'être envoyé.",
    });
  } catch (error) {
    console.error("Erreur mot de passe oublié :", error?.message || error);

    return res.status(500).json({
      success: false,
      error: "Impossible d'envoyer l'email pour le moment. Réessaie plus tard.",
    });
  }
};

export const resetPasswordController = async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    const result = await resetPasswordService({ token, newPassword });

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    if (!error?.statusCode || error.statusCode >= 500) {
      console.error(
        "Erreur réinitialisation mot de passe :",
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

export const verifyEmailController = async (req, res) => {
  try {
    const result = await verifyEmailService({ token: req.body.token });

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    if (!error?.statusCode || error.statusCode >= 500) {
      console.error("Erreur confirmation email :", error?.message || error);
    }

    const { statusCode, message } = getSafeErrorResponse(error);

    return res.status(statusCode).json({
      success: false,
      error: message,
    });
  }
};

export const resendVerificationController = async (req, res) => {
  try {
    await resendVerificationService({ email: req.body.email });

    return res.status(200).json({
      success: true,
      message:
        "Si un compte non confirmé existe avec cette adresse, un nouvel email vient d'être envoyé.",
    });
  } catch (error) {
    console.error("Erreur renvoi confirmation :", error?.message || error);

    return res.status(500).json({
      success: false,
      error: "Impossible d'envoyer l'email pour le moment. Réessaie plus tard.",
    });
  }
};
