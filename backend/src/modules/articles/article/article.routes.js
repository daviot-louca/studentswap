import { Router } from "express";

import {
  allArticle,
  article,
  myArticles,
  createArticle,
  updateArticle,
  deleteArticle,
  getSwipeArticles,
  detectSubCategory,
} from "./article.controller.js";

import AuthMiddleware, { optionalAuth } from "../../../middlewares/auth.middlewares.js";
import {
  createArticleSchema,
  updateArticleSchema,
} from "./article.schema.js";

import { validate } from "../../../middlewares/validation.middlewares.js";

const router = Router();

router.get("/", AuthMiddleware, allArticle);

router.get(
  "/swipe",
  optionalAuth,
  getSwipeArticles,
);

router.get(
  "/mine",
  AuthMiddleware,
  myArticles,
);

// Sous-catégorie proposée pendant la saisie (avant /:id)
router.get(
  "/detect-subcategory",
  AuthMiddleware,
  detectSubCategory,
);

router.post(
  "/",
  AuthMiddleware,
  validate(createArticleSchema),
  createArticle,
);

router.get(
  "/:id",
  optionalAuth,
  article,
);

router.patch(
  "/:id",
  AuthMiddleware,
  validate(updateArticleSchema),
  updateArticle,
);

router.delete(
  "/:id",
  AuthMiddleware,
  deleteArticle,
);

export default router;