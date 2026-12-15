import { Router } from "express";

import { validate } from "../../../middlewares/validation.middlewares.js";
import {
  createPointSwapSchema,
  updatePointSwapSchema,
  rendezVousIdSchema,
} from "../../rendezVous/rendezVous.schema.js";

import {
  getAdminPointsSwapController,
  createAdminPointSwapController,
  updateAdminPointSwapController,
  deleteAdminPointSwapController,
} from "./adminPointSwap.controller.js";

const router = Router();

router.get("/", getAdminPointsSwapController);
router.post("/", validate(createPointSwapSchema), createAdminPointSwapController);
router.patch("/:id", validate(updatePointSwapSchema), updateAdminPointSwapController);
router.delete("/:id", validate(rendezVousIdSchema), deleteAdminPointSwapController);

export default router;
