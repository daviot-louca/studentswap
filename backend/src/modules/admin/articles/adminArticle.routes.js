import { Router } from "express";

import {
  getAdminArticlesController,
  getAdminArticleByIdController,
  updateAdminArticleController,
  deleteAdminArticleController,
} from "./adminArticle.controller.js";

const router = Router();

router.get("/", getAdminArticlesController);
router.get("/:id", getAdminArticleByIdController);
router.patch("/:id", updateAdminArticleController);
router.delete("/:id", deleteAdminArticleController);

export default router;