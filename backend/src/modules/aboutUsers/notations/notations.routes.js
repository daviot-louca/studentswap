import { Router } from "express";
import authMiddleware from "../../../middlewares/auth.middlewares.js";

import {
  allNotations,
  notation,
  notationsForUser,
  notationForProposition,
  createNewNotation,
  removeNotation,
} from "./notations.controller.js";

import { validate } from "../../../middlewares/validation.middlewares.js";
import {
  createNotationSchema,
  notationIdSchema,
} from "./notations.schema.js";

const router = Router();

router.get("/", authMiddleware, allNotations);

router.get("/user/:userId", authMiddleware, notationsForUser);

router.get(
  "/proposition/:id",
  authMiddleware,
  validate(notationIdSchema, "params"),
  notationForProposition,
);

router.post(
  "/",
  authMiddleware,
  validate(createNotationSchema),
  createNewNotation,
);

router.get("/:id", authMiddleware, notation);

router.delete("/:id", authMiddleware, removeNotation);

export default router;
