import User from "../../../models/User.js";
import Role from "../../../models/Role.js";
import Ville from "../../../models/Ville.js";

import { hash, compare } from "bcrypt";

import jwt from "jsonwebtoken";
import { Op } from "sequelize";

import { trackEvent } from "../../analytics/analytics.service.js";
import { ANALYTICS_EVENTS } from "../../analytics/analytics.events.js";
import { sendMail } from "../../../utils/mailer.js";
import { assertEmailDomain } from "../../../utils/emailDomain.js";

const PASSWORD_HASH_ROUNDS = 12;
const JWT_ALGORITHM = "HS256";
const DEFAULT_JWT_EXPIRES_IN = "90d";

/*
 * Génère le JWT de session.
 * Utilisé à la connexion et à chaque /auth/me pour
 * prolonger la session (session glissante) : l'utilisateur
 * reste connecté tant qu'il ouvre l'app avant l'expiration.
 */
export const signAuthToken = (userId) =>
  jwt.sign(
    {
      id: userId,
    },

    process.env.JWT_SECRET,

    {
      algorithm: JWT_ALGORITHM,

      expiresIn: process.env.JWT_EXPIRES_IN || DEFAULT_JWT_EXPIRES_IN,
    },
  );

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const VALID_USER_STATUSES = new Set(["active", "suspended", "banned"]);

const createError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const assertJwtConfiguration = () => {
  if (
    typeof process.env.JWT_SECRET !== "string" ||
    process.env.JWT_SECRET.length < 32
  ) {
    console.error("JWT_SECRET absent ou trop faible.");
    throw createError("Configuration serveur invalide.", 500);
  }
};

const normalizeEmail = (email) => {
  if (typeof email !== "string") {
    return null;
  }

  const normalized = email.trim().toLowerCase();

  return normalized || null;
};

const normalizePseudo = (pseudo) => {
  if (typeof pseudo !== "string") {
    return null;
  }

  const normalized = pseudo.trim();

  return normalized || null;
};

const normalizeStatus = (status) => {
  if (typeof status !== "string") {
    return null;
  }

  const normalized = status.trim().toLowerCase();

  return VALID_USER_STATUSES.has(normalized) ? normalized : null;
};

const assertUuid = (value, message) => {
  if (typeof value !== "string" || !UUID_REGEX.test(value)) {
    throw createError(message, 400);
  }
};

const trackAuthEvent = async (payload) => {
  try {
    await trackEvent(payload);
  } catch (error) {
    console.error("Erreur analytics auth :", error?.message || error);
  }
};

export const registerService = async ({
  prenom,
  nom,
  pseudo,
  email,
  password,
  Id_villes,
  termsAccepted,
  privacyAccepted,
  ageConfirmed,
  newsletterOptin = false,
}) => {
  try {
    assertJwtConfiguration();

    const normalizedEmail = normalizeEmail(email);
    const normalizedPseudo = normalizePseudo(pseudo);

    if (!normalizedEmail || !normalizedPseudo) {
      throw createError("Données d'inscription invalides.", 400);
    }

    assertUuid(Id_villes, "L'identifiant de la ville est invalide.");

    if (!termsAccepted || !privacyAccepted || !ageConfirmed) {
      throw createError(
        "Les conditions légales et la déclaration d'âge sont obligatoires.",
        400,
      );
    }

    const existingUser = await User.findOne({
      where: {
        [Op.or]: [
          {
            email: normalizedEmail,
          },
          {
            pseudo: normalizedPseudo,
          },
        ],
      },
      attributes: ["Id_users", "email", "pseudo"],
    });

    if (existingUser) {
      if (existingUser.email === normalizedEmail) {
        throw createError("Cet email est déjà utilisé.", 409);
      }

      if (existingUser.pseudo === normalizedPseudo) {
        throw createError("Ce pseudo est déjà utilisé.", 409);
      }

      throw createError("Ces informations sont déjà utilisées.", 409);
    }

    await assertEmailDomain(normalizedEmail);

    const ville = await Ville.findByPk(Id_villes, {
      attributes: ["Id_villes", "nom"],
    });

    if (!ville) {
      throw createError("Ville introuvable.", 400);
    }

    const defaultRole = await Role.findOne({
      where: {
        nom: "user",
      },
      attributes: ["Id_roles", "nom"],
    });

    if (!defaultRole) {
      console.error("Rôle utilisateur introuvable dans la base de données.");

      throw createError("Configuration serveur invalide.", 500);
    }

    const hashedPassword = await hash(password, PASSWORD_HASH_ROUNDS);

    const now = new Date();

    const user = await User.create({
      prenom,
      nom,

      pseudo: normalizedPseudo,

      email: normalizedEmail,

      motsDePasse: hashedPassword,

      Id_villes: ville.Id_villes,

      Id_roles: defaultRole.Id_roles,

      nbrConnexion: 0,

      status: "active",

      banned_at: null,

      banned_reason: null,

      terms_accepted_at: now,

      privacy_accepted_at: now,

      legal_version: process.env.LEGAL_DOCUMENT_VERSION || "2026-09-27",

      age_confirmed_at: now,

      newsletter_optin: newsletterOptin === true,

      newsletter_optin_at: newsletterOptin === true ? now : null,

      created_at: now,

      updated_at: now,
    });

    await trackAuthEvent({
      event: ANALYTICS_EVENTS.USER_REGISTERED,

      userId: user.Id_users,
    });

    // Un échec d'envoi ne bloque pas l'inscription : l'email
    // peut être renvoyé depuis la page de connexion
    try {
      await sendVerificationEmail(user);
    } catch (mailError) {
      console.error(
        "Envoi email de confirmation impossible :",
        mailError?.message || mailError,
      );
    }

    const userData = user.toJSON();

    delete userData.motsDePasse;
    delete userData.password;

    return {
      ...userData,

      ville: {
        Id_villes: ville.Id_villes,

        nom: ville.nom,
      },
    };
  } catch (error) {
    if (error?.name === "SequelizeUniqueConstraintError") {
      throw createError("Ces informations sont déjà utilisées.", 409);
    }

    console.error("Erreur lors de l'inscription :", error?.message || error);

    throw error;
  }
};

export const loginService = async ({ email, password }) => {
  try {
    assertJwtConfiguration();

    const normalizedEmail = normalizeEmail(email);

    if (!normalizedEmail || typeof password !== "string") {
      throw createError("Identifiants incorrects.", 401);
    }

    const user = await User.findOne({
      where: {
        email: normalizedEmail,
      },

      attributes: [
        "Id_users",
        "prenom",
        "nom",
        "pseudo",
        "email",
        "motsDePasse",
        "nbrConnexion",
        "status",
        "banned_at",
        "banned_reason",
        "Id_villes",
        "Id_roles",
        "email_verified_at",
        "suspended_until",
      ],

      include: [
        {
          model: Role,

          as: "role",

          attributes: ["Id_roles", "nom"],

          required: true,
        },

        {
          model: Ville,

          as: "ville",

          attributes: ["Id_villes", "nom"],

          required: false,
        },
      ],
    });

    if (!user || !user.motsDePasse) {
      throw createError("Identifiants incorrects.", 401);
    }

    const isMatch = await compare(password, user.motsDePasse);

    if (!isMatch) {
      throw createError("Identifiants incorrects.", 401);
    }

    /*
     * Normalisation du statut.
     *
     * Permet d'éviter un refus si la base
     * contient par exemple " ACTIVE " ou "Active".
     */
    let normalizedStatus = normalizeStatus(user.status);

    // Suspension temporaire terminée : le compte redevient actif
    if (
      normalizedStatus === "suspended" &&
      user.suspended_until &&
      user.suspended_until <= new Date()
    ) {
      await User.update(
        { status: "active", suspended_until: null, banned_reason: null },
        { where: { Id_users: user.Id_users } },
      );

      normalizedStatus = "active";
    }

    /*
     * Si le statut n'est pas une valeur
     * connue, on considère le compte invalide.
     */
    if (!normalizedStatus) {
      console.error("Statut utilisateur invalide lors de la connexion :", {
        userId: user.Id_users,

        statusType: typeof user.status,

        statusValue: user.status,
      });

      throw createError("Compte utilisateur invalide.", 403);
    }

    /*
     * Refus uniquement pour les comptes
     * réellement suspendus ou bannis.
     */
    if (normalizedStatus !== "active") {
      console.warn("Connexion refusée pour compte non actif :", {
        userId: user.Id_users,

        status: normalizedStatus,
      });

      throw createError(
        normalizedStatus === "banned"
          ? "Votre compte a été banni."
          : "Votre compte est temporairement suspendu.",
        403,
      );
    }

    if (!user.role?.nom) {
      console.error(`Rôle invalide pour l'utilisateur ${user.Id_users}.`);

      throw createError("Compte utilisateur invalide.", 403);
    }

    // Vérifié après le mot de passe : on ne révèle rien sur un compte
    // sans connaître son mot de passe
    if (!user.email_verified_at) {
      const error = createError(
        "Confirme ton adresse email avant de te connecter. Pense à vérifier tes spams.",
        403,
      );
      error.code = "EMAIL_NOT_VERIFIED";
      throw error;
    }

    const newConnectionCount = Number.isInteger(user.nbrConnexion)
      ? user.nbrConnexion + 1
      : 1;

    await User.update(
      {
        nbrConnexion: newConnectionCount,

        updated_at: new Date(),
      },

      {
        where: {
          Id_users: user.Id_users,
        },
      },
    );

    await trackAuthEvent({
      event: ANALYTICS_EVENTS.USER_LOGIN,

      userId: user.Id_users,
    });

    const token = signAuthToken(user.Id_users);

    const userData = user.toJSON();

    // Renvoie le compteur à jour : le front s'en sert pour lancer
    // l'onboarding à la première connexion seulement.
    userData.nbrConnexion = newConnectionCount;

    delete userData.motsDePasse;
    delete userData.password;
    delete userData.banned_reason;

    return {
      token,

      user: userData,
    };
  } catch (error) {
    console.error("Erreur lors de la connexion :", error?.message || error);

    throw error;
  }
};

export const modifierMotDePasseService = async ({
  oldPassword,
  newPassword,
  id,
}) => {
  try {
    assertUuid(id, "Utilisateur invalide.");

    const user = await User.findByPk(id, {
      attributes: ["Id_users", "motsDePasse", "status"],
    });

    if (!user) {
      throw createError("Utilisateur introuvable.", 404);
    }

    const normalizedStatus = normalizeStatus(user.status);

    if (normalizedStatus !== "active") {
      throw createError("Votre compte n'est pas actif.", 403);
    }

    if (!user.motsDePasse) {
      throw createError("Compte utilisateur invalide.", 403);
    }

    const isMatch = await compare(oldPassword, user.motsDePasse);

    if (!isMatch) {
      throw createError("Ancien mot de passe incorrect.", 401);
    }

    const newPasswordHash = await hash(newPassword, PASSWORD_HASH_ROUNDS);

    await User.update(
      {
        motsDePasse: newPasswordHash,

        updated_at: new Date(),
      },

      {
        where: {
          Id_users: id,
        },
      },
    );

    return {
      message: "Mot de passe modifié avec succès.",
    };
  } catch (error) {
    console.error(
      "Erreur lors de la modification du mot de passe :",
      error?.message || error,
    );

    throw error;
  }
};

export const getMeService = async (id) => {
  try {
    assertUuid(id, "Utilisateur invalide.");

    const user = await User.findByPk(id, {
      // Position GPS jamais renvoyée : seulement « hasLocation »
      attributes: {
        exclude: ["motsDePasse", "banned_reason", "latitude", "longitude", "localisation_at"],
      },

      include: [
        {
          model: Role,

          as: "role",

          attributes: ["Id_roles", "nom"],
        },

        {
          model: Ville,

          as: "ville",

          attributes: ["Id_villes", "nom"],
        },
      ],
    });

    if (!user) {
      throw createError("Utilisateur introuvable.", 404);
    }

    const normalizedStatus = normalizeStatus(user.status);

    if (normalizedStatus !== "active") {
      console.warn("Accès /me refusé pour compte non actif :", {
        userId: user.Id_users,

        status: normalizedStatus ?? user.status,
      });

      throw createError("Votre compte n'est plus actif.", 403);
    }

    const location = await User.unscoped().findByPk(id, {
      attributes: ["latitude"],
      raw: true,
    });

    user.setDataValue("hasLocation", location?.latitude != null);

    return user;
  } catch (error) {
    console.error("Erreur récupération utilisateur :", error?.message || error);

    throw error;
  }
};


/* ============================================================
   MOT DE PASSE OUBLIÉ
   ============================================================ */

const RESET_TOKEN_EXPIRES_IN = "1h";

/*
 * Le secret du lien inclut le hash actuel du mot de passe :
 * dès que le mot de passe change, le lien devient invalide.
 * Lien à usage unique sans table supplémentaire en base.
 */
const escapeHtml = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char],
  );

const getResetSecret = (passwordHash) =>
  `${process.env.JWT_SECRET}${passwordHash}`;

export const forgotPasswordService = async ({ email }) => {
  assertJwtConfiguration();

  const user = await User.findOne({
    where: {
      email: email.trim().toLowerCase(),
    },
  });

  /*
   * Réponse identique que le compte existe ou non :
   * on ne révèle pas quels emails sont inscrits.
   */
  if (!user || normalizeStatus(user.status) !== "active" || !user.motsDePasse) {
    return;
  }

  const token = jwt.sign(
    {
      id: user.Id_users,
      purpose: "password_reset",
    },

    getResetSecret(user.motsDePasse),

    {
      algorithm: JWT_ALGORITHM,
      expiresIn: RESET_TOKEN_EXPIRES_IN,
    },
  );

  const frontUrl = (
    process.env.FRONT_URL || "https://swapply.loucadaviot.fr"
  ).replace(/\/$/, "");

  const resetUrl = `${frontUrl}/reset-password?token=${encodeURIComponent(token)}`;

  await sendMail({
    to: user.email,
    subject: "Réinitialisation de ton mot de passe Swapply",
    text: `Bonjour ${user.prenom},\n\nPour choisir un nouveau mot de passe, ouvre ce lien (valable 1 heure) :\n${resetUrl}\n\nSi tu n'es pas à l'origine de cette demande, ignore cet email.`,
    html: `
      <p>Bonjour ${escapeHtml(user.prenom)},</p>
      <p>Pour choisir un nouveau mot de passe, clique sur le lien ci-dessous (valable 1 heure) :</p>
      <p><a href="${resetUrl}">Réinitialiser mon mot de passe</a></p>
      <p>Si tu n'es pas à l'origine de cette demande, ignore cet email.</p>
    `,
  });
};

export const resetPasswordService = async ({ token, newPassword }) => {
  assertJwtConfiguration();

  const invalidLinkError = createError(
    "Lien invalide ou expiré. Refais une demande de mot de passe oublié.",
    400,
  );

  // Lecture non vérifiée de l'id pour retrouver le hash du mot de passe
  const decoded = jwt.decode(token);

  if (
    !decoded ||
    typeof decoded !== "object" ||
    decoded.purpose !== "password_reset" ||
    typeof decoded.id !== "string" ||
    !UUID_REGEX.test(decoded.id)
  ) {
    throw invalidLinkError;
  }

  const user = await User.findByPk(decoded.id);

  if (!user || !user.motsDePasse) {
    throw invalidLinkError;
  }

  try {
    jwt.verify(token, getResetSecret(user.motsDePasse), {
      algorithms: [JWT_ALGORITHM],
    });
  } catch {
    throw invalidLinkError;
  }

  if (normalizeStatus(user.status) !== "active") {
    throw createError("Votre compte n'est pas actif.", 403);
  }

  const newPasswordHash = await hash(newPassword, PASSWORD_HASH_ROUNDS);

  await User.update(
    {
      motsDePasse: newPasswordHash,
      updated_at: new Date(),
    },

    {
      where: {
        Id_users: user.Id_users,
      },
    },
  );

  return {
    message: "Mot de passe réinitialisé. Tu peux te connecter.",
  };
};


/* ============================================================
   CONFIRMATION DE L'EMAIL
   ============================================================ */

const EMAIL_VERIFY_EXPIRES_IN = "48h";

/*
 * Le secret inclut l'adresse : un lien envoyé pour une ancienne
 * adresse ne confirme pas la nouvelle.
 */
const getEmailVerifySecret = (email) => `${process.env.JWT_SECRET}:verify:${email}`;

const getFrontUrl = () =>
  (process.env.FRONT_URL || "https://swapply.loucadaviot.fr").replace(/\/$/, "");

export const sendVerificationEmail = async (user) => {
  assertJwtConfiguration();

  const token = jwt.sign(
    {
      id: user.Id_users,
      purpose: "email_verify",
    },

    getEmailVerifySecret(user.email),

    {
      algorithm: JWT_ALGORITHM,
      expiresIn: EMAIL_VERIFY_EXPIRES_IN,
    },
  );

  const verifyUrl = `${getFrontUrl()}/verify-email?token=${encodeURIComponent(token)}`;

  await sendMail({
    to: user.email,
    subject: "Confirme ton adresse email Swapply",
    text: `Bonjour ${user.prenom},\n\nBienvenue sur Swapply ! Pour activer ton compte, ouvre ce lien (valable 48 heures) :\n${verifyUrl}\n\nSi tu n'as pas créé de compte, ignore cet email.`,
    html: `
      <p>Bonjour ${escapeHtml(user.prenom)},</p>
      <p>Bienvenue sur Swapply ! Pour activer ton compte, clique sur le lien ci-dessous (valable 48 heures) :</p>
      <p><a href="${verifyUrl}">Confirmer mon adresse email</a></p>
      <p>Si tu n'as pas créé de compte, ignore cet email.</p>
    `,
  });
};

export const verifyEmailService = async ({ token }) => {
  assertJwtConfiguration();

  const invalidLinkError = createError(
    "Lien invalide ou expiré. Demande un nouvel email de confirmation.",
    400,
  );

  // Lecture non vérifiée de l'id pour retrouver l'adresse du compte
  const decoded = jwt.decode(token);

  if (
    !decoded ||
    typeof decoded !== "object" ||
    decoded.purpose !== "email_verify" ||
    typeof decoded.id !== "string" ||
    !UUID_REGEX.test(decoded.id)
  ) {
    throw invalidLinkError;
  }

  const user = await User.findByPk(decoded.id, {
    attributes: ["Id_users", "email", "email_verified_at"],
  });

  if (!user) {
    throw invalidLinkError;
  }

  try {
    jwt.verify(token, getEmailVerifySecret(user.email), {
      algorithms: [JWT_ALGORITHM],
    });
  } catch {
    throw invalidLinkError;
  }

  if (!user.email_verified_at) {
    await User.update(
      { email_verified_at: new Date(), updated_at: new Date() },
      { where: { Id_users: user.Id_users } },
    );
  }

  return {
    message: "Adresse email confirmée. Tu peux te connecter.",
  };
};

export const resendVerificationService = async ({ email }) => {
  const user = await User.findOne({
    where: { email: normalizeEmail(email) },
    attributes: ["Id_users", "email", "prenom", "status", "email_verified_at"],
  });

  // Réponse identique dans tous les cas : on ne révèle pas les comptes inscrits
  if (!user || user.email_verified_at || normalizeStatus(user.status) !== "active") {
    return;
  }

  await sendVerificationEmail(user);
};
