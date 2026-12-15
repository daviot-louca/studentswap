import { Router } from "express";

import authMiddleware from "../../middlewares/auth.middlewares.js";
import { validate } from "../../middlewares/validation.middlewares.js";

import {
  getPointsSwap,
  getPropositionRendezVous,
  createRendezVous,
  confirmRendezVous,
  cancelRendezVous,
  confirmMeetingRendezVous,
  reportAbsence,
} from "./rendezVous.controller.js";

import {
  createRendezVousSchema,
  rendezVousIdSchema,
} from "./rendezVous.schema.js";

const router = Router();

// Points Swap actifs, avec leurs créneaux
router.get("/points-swap", authMiddleware, getPointsSwap);

// Dernier rendez-vous d'une proposition
router.get(
  "/rendez-vous/proposition/:id",
  authMiddleware,
  validate(rendezVousIdSchema),
  getPropositionRendezVous,
);

// Le donneur choisit un point Swap et un créneau
router.post(
  "/rendez-vous",
  authMiddleware,
  validate(createRendezVousSchema),
  createRendezVous,
);

router.post("/rendez-vous/:id/confirmer", authMiddleware, validate(rendezVousIdSchema), confirmRendezVous);
router.post("/rendez-vous/:id/annuler", authMiddleware, validate(rendezVousIdSchema), cancelRendezVous);
// Chacun confirme que l'autre est venu
router.post("/rendez-vous/:id/rencontre", authMiddleware, validate(rendezVousIdSchema), confirmMeetingRendezVous);
router.post("/rendez-vous/:id/absence", authMiddleware, validate(rendezVousIdSchema), reportAbsence);

export default router;
