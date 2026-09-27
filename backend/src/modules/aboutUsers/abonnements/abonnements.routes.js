import { Router } from "express";

import authMiddleware from "../../../middlewares/auth.middlewares.js";
import { validate } from "../../../middlewares/validation.middlewares.js";
import {
  abonnementStatus,
  subscribe,
  unsubscribe,
} from "./abonnements.controller.js";
import { abonnementUserIdSchema } from "./abonnements.schema.js";

const router = Router();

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
