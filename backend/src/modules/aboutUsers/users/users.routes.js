import { Router } from "express";

import {
  getUserByIdController,
  getMyProfileController,
  exportMyDataController,
  getPublicUserProfileController,
  modifierProfilController,
  supprimerCompteController,
  getUsersController,
  searchUsersController,
  updateMyLocationController,
  deleteMyLocationController,
} from "./user.controller.js";

import authMiddleware from "../../../middlewares/auth.middlewares.js";
import adminMiddleware from "../../../middlewares/admin.middlewares.js";
import { validate } from "../../../middlewares/validation.middlewares.js";
import { modifierProfilSchema, updateLocationSchema } from "./user.schema.js";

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

// Ma position GPS (recherche « autour de moi »)
router.put(
  "/me/localisation",
  authMiddleware,
  validate(updateLocationSchema),
  updateMyLocationController,
);

router.delete(
  "/me/localisation",
  authMiddleware,
  deleteMyLocationController,
);

// Supprimer mon compte
router.delete(
  "/me",
  authMiddleware,
  supprimerCompteController,
);

// Rechercher des utilisateurs (pseudo, prénom, nom)
router.get(
  "/search",
  authMiddleware,
  searchUsersController,
);

router.get(
  "/:id/public",
  authMiddleware,
  getPublicUserProfileController,
);

// Récupérer un utilisateur complet (email inclus) — admin uniquement.
// Les autres utilisateurs passent par /:id/public.
router.get(
  "/:id",
  authMiddleware,
  adminMiddleware,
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
