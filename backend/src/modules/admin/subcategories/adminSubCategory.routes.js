import { Router } from "express";

import {
  getAdminSubCategoriesController,
  getAdminSubCategoryByIdController,
  createAdminSubCategoryController,
  updateAdminSubCategoryController,
  deleteAdminSubCategoryController,
} from "./adminSubCategory.controller.js";

const router = Router();

router.get("/", getAdminSubCategoriesController);
router.get("/:id", getAdminSubCategoryByIdController);
router.post("/", createAdminSubCategoryController);
router.patch("/:id", updateAdminSubCategoryController);
router.delete("/:id", deleteAdminSubCategoryController);

export default router;