import { Router } from "express";

import {
  getAdminDashboardController,
} from "./adminDashboard.controller.js";

const router = Router();

router.get("/", getAdminDashboardController);

export default router;