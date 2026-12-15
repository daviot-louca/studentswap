import { Router } from "express";

import {
  getTypeAnnonces,
  getActiveTypeAnnoncesController,
  getTypeAnnonce,
  createTypeAnnonceController,
  updateTypeAnnonceController,
  deleteTypeAnnonceController,
} from "./typeArticle.controller.js";
import authMiddleware from "../../../middlewares/auth.middlewares.js";
import adminMiddleware from "../../../middlewares/admin.middlewares.js";

// Modification réservée aux administrateurs
const router = Router();

router.get("/", getTypeAnnonces);

router.get("/actifs", getActiveTypeAnnoncesController);

router.get("/:id", getTypeAnnonce);

router.post("/", authMiddleware, adminMiddleware, createTypeAnnonceController);

router.patch("/:id", authMiddleware, adminMiddleware, updateTypeAnnonceController);

router.delete("/:id", authMiddleware, adminMiddleware, deleteTypeAnnonceController);

export default router;