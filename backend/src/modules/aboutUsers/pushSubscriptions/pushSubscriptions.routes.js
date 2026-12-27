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
  authMiddleware,
  getPushSubscriptions,
);

/*
 * GET /api/push-subscriptions/:id
 */
router.get(
  "/:id",
  authMiddleware,
  validate(
    pushSubscriptionIdSchema,
    "params",
  ),
  getPushSubscription,
);

/*
 * POST /api/push-subscriptions
 */
router.post(
  "/",
  authMiddleware,
  subscribeToPush,
);

/*
 * DELETE /api/push-subscriptions
 */
router.delete(
  "/",
  authMiddleware,
  validate(deletePushSubscriptionSchema, "body"),
  unsubscribeFromPush,
);

/*
 * DELETE /api/push-subscriptions/:id
 */
router.delete(
  "/:id",
  authMiddleware,
  validate(
    pushSubscriptionIdSchema,
    "params",
  ),
  deletePushSubscriptionController,
);

export default router;