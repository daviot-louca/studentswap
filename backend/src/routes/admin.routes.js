import { Router } from "express";

import adminUsers from "../modules/admin/users/adminUser.routes.js";
import adminArticles from "../modules/admin/articles/adminArticle.routes.js";
import adminReports from "../modules/admin/reports/adminReport.routes.js";
import adminCategories from "../modules/admin/categories/adminCategory.routes.js";
import adminSubCategories from "../modules/admin/subcategories/adminSubCategory.routes.js";
import adminTags from "../modules/admin/tags/adminTag.routes.js";
import adminModeration from "../modules/admin/moderation/adminModeration.routes.js";
import adminDashboard from "../modules/admin/dashboard/adminDashboard.routes.js";
import adminAnalytics from "../modules/analytics/analytics.routes.js";
import adminRoles from "../modules/admin/roles/roles.routes.js";
import adminPointsSwap from "../modules/admin/pointsSwap/adminPointSwap.routes.js";

import AuthMiddleware from "../middlewares/auth.middlewares.js";
import adminMiddleware from "../middlewares/admin.middlewares.js";

const router = Router();

router.use(AuthMiddleware);
router.use(adminMiddleware);

router.use("/users", adminUsers);
router.use("/articles", adminArticles);
router.use("/reports", adminReports);
router.use("/categories", adminCategories);
router.use("/subcategories", adminSubCategories);
router.use("/tags", adminTags);
router.use("/moderation", adminModeration);
router.use("/dashboard", adminDashboard);
router.use("/analytics", adminAnalytics);
router.use("/roles", adminRoles);
router.use("/points-swap", adminPointsSwap);

export default router;