import { Router } from "express";

import {
  getAnalyticsOverviewController,
  getAnalyticsActivityController,
  getAnalyticsUsersController,
  getAnalyticsArticlesController,
  getAnalyticsSwipesController,
  getAnalyticsPropositionsController,
  getAnalyticsReportsController,
  getAnalyticsInsightsController,
} from "./analytics.controller.js";

const router = Router();

// Statistiques complètes calculées sur les tables réelles
router.get("/insights", getAnalyticsInsightsController);

router.get(
  "/overview",
  getAnalyticsOverviewController
);

router.get(
  "/activity",
  getAnalyticsActivityController
);

router.get(
  "/users",
  getAnalyticsUsersController
);

router.get(
  "/articles",
  getAnalyticsArticlesController
);

router.get(
  "/swipes",
  getAnalyticsSwipesController
);

router.get(
  "/propositions",
  getAnalyticsPropositionsController
);

router.get(
  "/reports",
  getAnalyticsReportsController
);

export default router;