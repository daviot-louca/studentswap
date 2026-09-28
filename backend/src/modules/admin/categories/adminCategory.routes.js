import { Router } from "express";

import {
  getAdminCategoriesController,
  getAdminCategoryByIdController,
  createAdminCategoryController,
  updateAdminCategoryController,
  deleteAdminCategoryController,
} from "./adminCategory.controller.js";

const router = Router();

router.get("/", getAdminCategoriesController);
router.get("/:id", getAdminCategoryByIdController);
router.post("/", createAdminCategoryController);
router.patch("/:id", updateAdminCategoryController);
router.delete("/:id", deleteAdminCategoryController);

export default router;