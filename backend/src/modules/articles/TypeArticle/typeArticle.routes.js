import { Router } from "express";

import {
  getTypeAnnonces,
  getActiveTypeAnnoncesController,
  getTypeAnnonce,
  createTypeAnnonceController,
  updateTypeAnnonceController,
  deleteTypeAnnonceController,
} from "./typeArticle.controller.js";

const router = Router();

router.get("/", getTypeAnnonces);

router.get("/actifs", getActiveTypeAnnoncesController);

router.get("/:id", getTypeAnnonce);

router.post("/", createTypeAnnonceController);

router.patch("/:id", updateTypeAnnonceController);

router.delete("/:id", deleteTypeAnnonceController);

export default router;