import { Router } from "express";

import {
  getPublicKey,
  getPushSubscriptions,
  getPushSubscription,
  subscribeToPush,
  unsubscribeFromPush,
  deletePushSubscriptionController,
} from "./pushSubscriptions.controller.js";

import authMiddleware from "../../../middlewares/auth.middlewares.js";

import { validate } from "../../../middlewares/validation.middlewares.js";

import {
  deletePushSubscriptionSchema,
  pushSubscriptionIdSchema,
} from "./pushSubscriptions.schema.js";

const router = Router();

/*
 * GET /api/push-subscriptions/public-key
 *
 * La clé publique VAPID peut être récupérée sans authentification.
 * Elle ne constitue pas une donnée secrète.
 */
router.get(
  "/public-key",
  getPublicKey,
);

/*
 * GET /api/push-subscriptions
 */
router.get(
  "/",
  getPushSubscriptions,
);

/*
 * GET /api/push-subscriptions/:id
 */
router.get(
  "/:id",
  validate(
    pushSubscriptionIdSchema,
    "params",
  ),
  getPushSubscription,
);

/*
 * POST /api/push-subscriptions
 *
 * La validation est effectuée dans le controller
 * afin de pouvoir retourner précisément l'erreur Zod.
 */
router.post(
  "/",
  subscribeToPush,
);

/*
 * DELETE /api/push-subscriptions
 */
router.delete(
  "/",
  validate(deletePushSubscriptionSchema),
  unsubscribeFromPush,
);

/*
 * DELETE /api/push-subscriptions/:id
 */
router.delete(
  "/:id",
  validate(
    pushSubscriptionIdSchema,
    "params",
  ),
  deletePushSubscriptionController,
);

export default router;