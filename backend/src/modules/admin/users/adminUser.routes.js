import { Router } from "express";
import { validate } from "../../../middlewares/validation.middlewares.js";
import adminUpdateUserSchema from "./adminUser.schema.js";

import {
  getAdminUsersController,
  getAdminUserByIdController,
  updateAdminUserController,
  deleteAdminUserController,
} from "./adminUser.controller.js";

const router = Router();

/**
 * Liste des utilisateurs
 *
 * GET /api/admin/users
 *
 * Exemples :
 * /api/admin/users?page=1&limit=20
 * /api/admin/users?search=luc
 * /api/admin/users?role=admin
 * /api/admin/users?ville=UUID
 */
router.get("/", getAdminUsersController);

/**
 * Détail d'un utilisateur
 */
router.get("/:id", getAdminUserByIdController);

/**
 * Modification d'un utilisateur
 */
router.patch(
  "/:id",
  validate(adminUpdateUserSchema),
  updateAdminUserController,
);

/**
 * Suppression d'un utilisateur
 */
router.delete(
  "/:id",
  deleteAdminUserController,
);

export default router;