import { Router } from "express";

import {
  allNotifications,
  notification,
  readNotification,
  readAllNotifications,
  removeNotification,
  unreadCounts,
} from "./notifications.controller.js";

import { notificationIdSchema } from "./notifications.schema.js";

import authMiddleware from "../../../middlewares/auth.middlewares.js";
import { validate } from "../../../middlewares/validation.middlewares.js";

const router = Router();

/**
 * GET /api/notifications
 *
 * Récupère les notifications de l'utilisateur connecté.
 */
router.get(
  "/",
  authMiddleware,
  allNotifications,
);

/**
 * GET /api/notifications/unread-counts
 *
 * Nombre de notifications et de messages non lus,
 * pour les pastilles du menu. Placée avant /:id.
 */
router.get(
  "/unread-counts",
  authMiddleware,
  unreadCounts,
);

/**
 * PATCH /api/notifications/read-all
 *
 * Marque toutes les notifications comme lues.
 *
 * IMPORTANT :
 * Cette route doit être placée avant /:id.
 */
router.patch(
  "/read-all",
  authMiddleware,
  readAllNotifications,
);

/**
 * GET /api/notifications/:id
 *
 * Récupère une notification précise.
 */
router.get(
  "/:id",
  authMiddleware,
  validate(notificationIdSchema, "params"),
  notification,
);

/**
 * PATCH /api/notifications/:id/read
 *
 * Marque une notification précise comme lue.
 */
router.patch(
  "/:id/read",
  authMiddleware,
  validate(notificationIdSchema, "params"),
  readNotification,
);

/**
 * DELETE /api/notifications/:id
 *
 * Supprime une notification.
 */
router.delete(
  "/:id",
  authMiddleware,
  validate(notificationIdSchema, "params"),
  removeNotification,
);

export default router;