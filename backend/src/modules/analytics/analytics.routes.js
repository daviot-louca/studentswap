import { Router } from "express";

import {
  getAnalyticsOverviewController,
  getAnalyticsActivityController,
  getAnalyticsUsersController,
  getAnalyticsArticlesController,
  getAnalyticsSwipesController,
  getAnalyticsPropositionsController,
  getAnalyticsReportsController,
} from "./analytics.controller.js";

const router = Router();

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