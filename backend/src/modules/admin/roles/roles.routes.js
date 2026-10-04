import { Router } from "express";

import {
  allRoles,
  role,
  createRole,
  updateRole,
  deleteRole,
} from "./roles.controller.js";

import { createRoleSchema, updateRoleSchema } from "./roles.schema.js";

import { validate } from "../../../middlewares/validation.middlewares.js";

const router = Router();

router.get("/", allRoles);

/*
 * Récupérer un rôle
 */
router.get("/:id", role);

/*
 * Créer un rôle
 */
router.post("/", validate(createRoleSchema), createRole);

/*
 * Modifier un rôle
 */
router.patch("/:id", validate(updateRoleSchema), updateRole);

/*
 * Supprimer un rôle
 */
router.delete("/:id", deleteRole);

export default router;
