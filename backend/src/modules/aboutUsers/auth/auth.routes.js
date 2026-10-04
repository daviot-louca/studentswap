import { Router } from "express";
import rateLimit from "express-rate-limit";

import {
  registerController,
  loginController,
  getMeController,
  modifierMotDePasseController,
} from "./auth.controller.js";

import {
  registerSchema,
  loginSchema,
  modifierMotDePasseSchema,
} from "./auth.schemas.js";

import authMiddleware from "../../../middlewares/auth.middlewares.js";

import { validate } from "../../../middlewares/validation.middlewares.js";

const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  max: 10,

  standardHeaders: true,
  legacyHeaders: false,

  skipSuccessfulRequests: true,

  message: {
    success: false,
    error: "Trop de tentatives de connexion. Réessayez plus tard.",
  },
});

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,

  max: 10,

  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    error: "Trop de tentatives d'inscription. Réessayez plus tard.",
  },
});

const passwordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,

  max: 5,

  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    error: "Trop de tentatives. Réessayez plus tard.",
  },
});

router.post(
  "/register",
  registerLimiter,
  validate(registerSchema),
  registerController,
);

router.post("/login", loginLimiter, validate(loginSchema), loginController);

router.patch(
  "/password",
  authMiddleware,
  passwordLimiter,
  validate(modifierMotDePasseSchema),
  modifierMotDePasseController,
);

router.get("/me", authMiddleware, getMeController);

export default router;
