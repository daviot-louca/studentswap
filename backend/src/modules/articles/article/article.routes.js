import { Router } from "express";

import {
  allArticle,
  article,
  myArticles,
  createArticle,
  updateArticle,
  deleteArticle,
  getSwipeArticles,
} from "./article.controller.js";

import AuthMiddleware from "../../../middlewares/auth.middlewares.js";
import {
  createArticleSchema,
  updateArticleSchema,
} from "./article.schema.js";

import { validate } from "../../../middlewares/validation.middlewares.js";

const router = Router();

router.get("/", AuthMiddleware, allArticle);

router.get(
  "/swipe",
  AuthMiddleware,
  getSwipeArticles,
);

router.get(
  "/mine",
  AuthMiddleware,
  myArticles,
);

router.post(
  "/",
  AuthMiddleware,
  validate(createArticleSchema),
  createArticle,
);

router.get(
  "/:id",
  AuthMiddleware,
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