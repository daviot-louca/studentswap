import { Router } from "express";
import { z } from "zod";

import authMiddleware from "../../middlewares/auth.middlewares.js";
import { validate } from "../../middlewares/validation.middlewares.js";
import {
  getMyBadgesService,
  getRecapService,
  getUserBadgesService,
  markBadgesSeenService,
  setFeaturedBadgesService,
} from "./badges.service.js";

const router = Router();

const handle = (action) => async (req, res, next) => {
  try {
    res.status(200).json({ success: true, data: await action(req) });
  } catch (error) {
    next(error);
  }
};

const userIdSchema = z.object({ userId: z.string().uuid() });
const recapSchema = z.object({
  mois: z
    .string()
    .regex(/^20\d{2}-(0[1-9]|1[0-2])$/)
    .optional(),
});
const featuredSchema = z.object({
  codes: z.array(z.string().max(60)).max(3),
});

// Les 200 badges, avec la progression du membre connecté
router.get("/", authMiddleware, handle((req) => getMyBadgesService(req.user.id)));

router.get(
  "/recap",
  authMiddleware,
  validate(recapSchema, "query"),
  handle((req) => getRecapService(req.user.id, req.query.mois)),
);

router.post(
  "/vus",
  authMiddleware,
  handle(async (req) => {
    await markBadgesSeenService(req.user.id);
    return { vus: true };
  }),
);

router.put(
  "/en-avant",
  authMiddleware,
  validate(featuredSchema, "body"),
  handle(async (req) => {
    await setFeaturedBadgesService(req.user.id, req.body.codes);
    return { codes: req.body.codes };
  }),
);

// Badges obtenus par un autre membre
router.get(
  "/users/:userId",
  authMiddleware,
  validate(userIdSchema, "params"),
  handle((req) => getUserBadgesService(req.params.userId)),
);

export default router;
