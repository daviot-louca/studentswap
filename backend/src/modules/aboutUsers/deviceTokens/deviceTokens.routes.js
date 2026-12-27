import { Router } from "express";
import { z } from "zod";

import authMiddleware from "../../../middlewares/auth.middlewares.js";
import { validate } from "../../../middlewares/validation.middlewares.js";
import { DeviceToken } from "../../../models/index.js";

const router = Router();

const tokenSchema = z.string().regex(/^[0-9a-f]{64,200}$/i, "Jeton d'appareil invalide.");

// Enregistre l'iPhone de l'utilisateur connecté
router.post(
  "/",
  authMiddleware,
  validate(
    z.object({
      body: z.object({
        token: tokenSchema,
        environnement: z.enum(["production", "sandbox"]).default("production"),
      }),
    }),
  ),
  async (req, res, next) => {
    try {
      const { token, environnement } = req.body;

      // Un appareil appartient au dernier compte connecté dessus
      await DeviceToken.upsert(
        { token, environnement, Id_users: req.user.id },
        { conflictFields: ["token"], fields: ["Id_users", "environnement"] },
      );

      res.status(201).json({ success: true });
    } catch (error) {
      next(error);
    }
  },
);

// À la déconnexion
router.delete(
  "/:token",
  authMiddleware,
  validate(z.object({ token: tokenSchema }), "params"),
  async (req, res, next) => {
    try {
      await DeviceToken.destroy({
        where: { token: req.params.token, Id_users: req.user.id },
      });

      res.status(200).json({ success: true });
    } catch (error) {
      next(error);
    }
  },
);

export default router;
