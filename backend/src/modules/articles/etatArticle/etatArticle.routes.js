import { Router } from "express";
const router = Router();
import {
  allEtat,
  createEtat,
  etat,
  updateEtat,
  deleteEtat,
} from "./etatArticle.controller.js";
import authMiddleware, { optionalAuth } from "../../../middlewares/auth.middlewares.js";
import adminMiddleware from "../../../middlewares/admin.middlewares.js";
import { validate } from "../../../middlewares/validation.middlewares.js";
import {
  createEtatArticleSchema,
  updateEtatArticleSchema,
} from "./etatArticle.schema.js";
router.get("/", optionalAuth, allEtat);
router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  validate(createEtatArticleSchema),
  createEtat,
);
router.get("/:id", optionalAuth, etat);
router.patch(
  "/:id",
  authMiddleware,
  adminMiddleware,
  validate(updateEtatArticleSchema),
  updateEtat,
);
router.delete("/:id", authMiddleware, adminMiddleware, deleteEtat);

export default router;
