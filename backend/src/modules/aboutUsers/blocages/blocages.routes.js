import { Router } from "express";
import { z } from "zod";

import authMiddleware from "../../../middlewares/auth.middlewares.js";
import { validate } from "../../../middlewares/validation.middlewares.js";
import {
  createBlocage,
  deleteBlocage,
  getMyBlocages,
} from "./blocages.service.js";

const router = Router();

const userIdSchema = z.object({
  userId: z.string().uuid(),
});

// Membres bloqués par l'utilisateur connecté
router.get("/", authMiddleware, async (req, res, next) => {
  try {
    res.status(200).json({ success: true, data: await getMyBlocages(req.user.id) });
  } catch (error) {
    next(error);
  }
});

router.post("/:userId", authMiddleware, validate(userIdSchema, "params"), async (req, res, next) => {
  try {
    await createBlocage(req.user.id, req.params.userId);
    res.status(201).json({ success: true, data: { blocked: true } });
  } catch (error) {
    next(error);
  }
});

router.delete("/:userId", authMiddleware, validate(userIdSchema, "params"), async (req, res, next) => {
  try {
    await deleteBlocage(req.user.id, req.params.userId);
    res.status(200).json({ success: true, data: { blocked: false } });
  } catch (error) {
    next(error);
  }
});

export default router;
