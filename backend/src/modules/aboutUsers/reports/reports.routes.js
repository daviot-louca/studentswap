import { Router } from "express";

import {
  allReports,
  report,
  myReports,
  createNewReport,
  removeReport,
  removeMyReport,
  createNewUserReport,
} from "./reports.controller.js";

import authMiddleware from "../../../middlewares/auth.middlewares.js";
import adminMiddleware from "../../../middlewares/admin.middlewares.js";
import { validate } from "../../../middlewares/validation.middlewares.js";

import {
  createReportSchema,
  createUserReportSchema,
  reportIdSchema,
} from "./reports.schema.js";

const router = Router();

/*
 * Créer un signalement
 * Accessible aux utilisateurs connectés
 */
router.post("/", authMiddleware, validate(createReportSchema), createNewReport);
router.post("/user", authMiddleware, validate(createUserReportSchema), createNewUserReport);

router.get("/me", authMiddleware, myReports);
router.delete("/me/:id", authMiddleware, validate(reportIdSchema, "params"), removeMyReport);

/*
 * Récupérer tous les signalements
 * Réservé aux administrateurs
 */
router.get("/", authMiddleware, adminMiddleware, allReports);

/*
 * Récupérer un signalement
 * Réservé aux administrateurs
 */
router.get(
  "/:id",
  authMiddleware,
  adminMiddleware,
  validate(reportIdSchema, "params"),
  report,
);

/*
 * Supprimer un signalement
 * Réservé aux administrateurs
 */
router.delete(
  "/:id",
  authMiddleware,
  adminMiddleware,
  validate(reportIdSchema, "params"),
  removeReport,
);

export default router;
