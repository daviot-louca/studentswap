import { Router } from "express";
import rateLimit, { ipKeyGenerator } from "express-rate-limit";
import { perInstance } from "../../../config/rateLimit.js";

import {
  registerController,
  loginController,
  getMeController,
  modifierMotDePasseController,
  forgotPasswordController,
  resetPasswordController,
  logoutController,
  verifyEmailController,
  resendVerificationController,
} from "./auth.controller.js";

import {
  registerSchema,
  loginSchema,
  modifierMotDePasseSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyEmailSchema,
  resendVerificationSchema,
} from "./auth.schemas.js";

import authMiddleware from "../../../middlewares/auth.middlewares.js";

import { validate } from "../../../middlewares/validation.middlewares.js";

const router = Router();

/* ============================================================
   RATE LIMITER CONNEXION
   - 10 échecs / 15 minutes pour un même compte depuis une même IP :
     bloque les essais de mots de passe sur un compte.
   - 1000 échecs / 15 minutes par IP, tous comptes confondus :
     bloque les essais sur beaucoup de comptes, sans gêner un campus
     entier (500 étudiants) derrière la même IP.
   Les connexions réussies ne consomment pas le quota.
   ============================================================ */

const loginAccountLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: perInstance(10),

  keyGenerator: (req) =>
    `${ipKeyGenerator(req.ip)}:${String(req.body?.email || "").trim().toLowerCase()}`,

  standardHeaders: true,
  legacyHeaders: false,

  skipSuccessfulRequests: true,

  message: {
    success: false,
    error: "Trop de tentatives de connexion. Réessayez dans 15 minutes.",
  },
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: perInstance(1000),

  standardHeaders: true,
  legacyHeaders: false,

  skipSuccessfulRequests: true,

  message: {
    success: false,
    error: "Trop de tentatives de connexion. Réessayez plus tard.",
  },
});

/* ============================================================
   RATE LIMITER INSCRIPTION
   200 échecs / 15 minutes / IP (campus derrière une même IP)
   Les inscriptions réussies ne consomment pas le quota.
   ============================================================ */

const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: perInstance(200),

  standardHeaders: true,
  legacyHeaders: false,

  skipSuccessfulRequests: true,

  message: {
    success: false,
    error: "Trop de tentatives d'inscription. Réessayez plus tard.",
  },
});

/* ============================================================
   RATE LIMITER MODIFICATION MOT DE PASSE
   100 requêtes / 15 minutes / IP (campus derrière une même IP)
   ============================================================ */

const passwordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: perInstance(100),

  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    error: "Trop de tentatives. Réessayez plus tard.",
  },
});

/* ============================================================
   RATE LIMITER MOT DE PASSE OUBLIÉ
   - 5 demandes / 15 minutes pour un même email depuis une même IP :
     évite le spam d'emails vers une adresse.
   - 100 demandes / 15 minutes par IP, tous emails confondus :
     ne bloque pas un campus entier derrière la même IP.
   ============================================================ */

const forgotPasswordEmailLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: perInstance(5),

  keyGenerator: (req) =>
    `${ipKeyGenerator(req.ip)}:${String(req.body?.email || "").trim().toLowerCase()}`,

  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    error: "Trop de demandes. Réessayez dans quelques minutes.",
  },
});

const forgotPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: perInstance(100),

  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    error: "Trop de demandes. Réessayez dans quelques minutes.",
  },
});

/* ============================================================
   INSCRIPTION
   ============================================================ */

router.post(
  "/register",
  registerLimiter,
  validate(registerSchema),
  registerController,
);

/* ============================================================
   CONNEXION
   ============================================================ */

router.post(
  "/login",
  loginLimiter,
  loginAccountLimiter,
  validate(loginSchema),
  loginController,
);

/* ============================================================
   DÉCONNEXION : efface le cookie de session
   ============================================================ */

router.post("/logout", logoutController);

/* ============================================================
   MODIFICATION MOT DE PASSE
   ============================================================ */

router.patch(
  "/password",
  authMiddleware,
  passwordLimiter,
  validate(modifierMotDePasseSchema),
  modifierMotDePasseController,
);

/* ============================================================
   MOT DE PASSE OUBLIÉ
   ============================================================ */

router.post(
  "/forgot-password",
  forgotPasswordLimiter,
  forgotPasswordEmailLimiter,
  validate(forgotPasswordSchema),
  forgotPasswordController,
);

router.post(
  "/reset-password",
  passwordLimiter,
  validate(resetPasswordSchema),
  resetPasswordController,
);

/* ============================================================
   CONFIRMATION DE L'EMAIL
   ============================================================ */

router.post(
  "/verify-email",
  passwordLimiter,
  validate(verifyEmailSchema),
  verifyEmailController,
);

// Même limite que le mot de passe oublié : évite le spam d'emails
router.post(
  "/resend-verification",
  forgotPasswordLimiter,
  forgotPasswordEmailLimiter,
  validate(resendVerificationSchema),
  resendVerificationController,
);

/* ============================================================
   UTILISATEUR CONNECTÉ
   ============================================================ */

router.get(
  "/me",
  authMiddleware,
  getMeController,
);

export default router;