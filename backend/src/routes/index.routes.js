import { Router } from "express";

import userRoutes from "./user.routes.js";
import adminRoutes from "./admin.routes.js";

const router = Router();

router.get("/", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "StudentSwap API",
  });
});

router.use("/", userRoutes);

router.use("/admin", adminRoutes);

export default router;