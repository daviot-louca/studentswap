import { Router } from "express";

import {
  getAdminModerationController,
  getAdminModerationByIdController,
  resolveAdminModerationController,
  rejectAdminModerationController,
  deleteReportedArticleController,
} from "./adminModeration.controller.js";

const router = Router();

router.get("/", getAdminModerationController);
router.get("/:id", getAdminModerationByIdController);

router.patch("/:id/resolve", resolveAdminModerationController);
router.patch("/:id/reject", rejectAdminModerationController);

router.delete(
  "/articles/:id",
  deleteReportedArticleController
);

export default router;