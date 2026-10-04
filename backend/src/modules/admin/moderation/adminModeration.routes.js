import { Router } from "express";

import {
  getAdminModerationController,
  getAdminModerationByIdController,
  resolveAdminModerationController,
  rejectAdminModerationController,
  moderateAdminModerationController,
  deleteReportedArticleController,
} from "./adminModeration.controller.js";

const router = Router();

/*
 * Liste des signalements.
 */
router.get(
  "/",
  getAdminModerationController
);

/*
 * Détail d'un signalement.
 */
router.get(
  "/:id",
  getAdminModerationByIdController
);

/*
 * Traitement simple du signalement.
 */
router.patch(
  "/:id/resolve",
  resolveAdminModerationController
);

/*
 * Rejet du signalement.
 */
router.patch(
  "/:id/reject",
  rejectAdminModerationController
);

/*
 * Vraie décision de modération :
 *
 * none
 * warning
 * suspension
 * ban
 */
router.patch(
  "/:id/moderate",
  moderateAdminModerationController
);

/*
 * Suppression d'un article.
 */
router.delete(
  "/articles/:id",
  deleteReportedArticleController
);

export default router;