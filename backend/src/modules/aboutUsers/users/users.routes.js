import { Router } from "express";

import {
  getUserByIdController,
  getMyProfileController,
  exportMyDataController,
  getPublicUserProfileController,
  modifierProfilController,
  supprimerCompteController,
  getUsersController,
} from "./user.controller.js";

import authMiddleware from "../../../middlewares/auth.middlewares.js";
import adminMiddleware from "../../../middlewares/admin.middlewares.js";
import { validate } from "../../../middlewares/validation.middlewares.js";
import { modifierProfilSchema } from "./user.schema.js";

const router = Router();

// Mon profil
router.get(
  "/me",
  authMiddleware,
  getMyProfileController,
);

// Export des données personnelles de l'utilisateur connecté
router.get(
  "/me/export",
  authMiddleware,
  exportMyDataController,
);

// Modifier mon profil
router.patch(
  "/me",
  authMiddleware,
  validate(modifierProfilSchema),
  modifierProfilController,
);

// Supprimer mon compte
router.delete(
  "/me",
  authMiddleware,
  supprimerCompteController,
);

router.get(
  "/:id/public",
  authMiddleware,
  getPublicUserProfileController,
);

// Récupérer un utilisateur
router.get(
  "/:id",
  authMiddleware,
  getUserByIdController,
);

// Tous les utilisateurs — admin
router.get(
  "/",
  authMiddleware,
  adminMiddleware,
  getUsersController,
);

export default router;
