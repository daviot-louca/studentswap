import { Router } from "express";

import authMiddleware from "../../../middlewares/auth.middlewares.js";
import { validate } from "../../../middlewares/validation.middlewares.js";
import {
  abonnementStatus,
  myAbonnements,
  subscribe,
  unsubscribe,
} from "./abonnements.controller.js";
import { abonnementUserIdSchema } from "./abonnements.schema.js";

const router = Router();

// Utilisateurs suivis par l'utilisateur connecté
router.get(
  "/",
  authMiddleware,
  myAbonnements,
);

router.get(
  "/:userId/status",
  authMiddleware,
  validate(abonnementUserIdSchema, "params"),
  abonnementStatus,
);

router.post(
  "/:userId",
  authMiddleware,
  validate(abonnementUserIdSchema, "params"),
  subscribe,
);

router.delete(
  "/:userId",
  authMiddleware,
  validate(abonnementUserIdSchema, "params"),
  unsubscribe,
);

export default router;
