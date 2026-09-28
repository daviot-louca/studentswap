import { Router } from "express";

import {
  getAdminReportsController,
  getAdminReportByIdController,
  updateAdminReportController,
  deleteAdminReportController,
} from "./adminReport.controller.js";

const router = Router();

router.get("/", getAdminReportsController);
router.get("/:id", getAdminReportByIdController);
router.patch("/:id", updateAdminReportController);
router.delete("/:id", deleteAdminReportController);

export default router;