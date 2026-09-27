import { Router } from "express";

import AuthMiddleware from "../../../middlewares/auth.middlewares.js";

import {
  getSouhaitsEchange,
  getSouhaitEchangeById,
  createSouhaitEchange,
  updateSouhaitEchange,
  deleteSouhaitEchange,
  replaceSouhaitsEchange,
} from "./SouhaitEchange.controller.js";

const router = Router();

router.use(AuthMiddleware);

router.get("/article/:articleId", getSouhaitsEchange);

router.put("/article/:articleId", replaceSouhaitsEchange);

router.post("/article/:articleId", createSouhaitEchange);

router.get("/:id", getSouhaitEchangeById);

router.patch("/:id", updateSouhaitEchange);

router.delete("/:id", deleteSouhaitEchange);

export default router;
