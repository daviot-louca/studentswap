import { Router } from "express";

import {
  getAdminTagsController,
  getAdminTagByIdController,
  createAdminTagController,
  updateAdminTagController,
  deleteAdminTagController,
} from "./adminTag.controller.js";

const router = Router();

router.get("/", getAdminTagsController);
router.get("/:id", getAdminTagByIdController);
router.post("/", createAdminTagController);
router.patch("/:id", updateAdminTagController);
router.delete("/:id", deleteAdminTagController);

export default router;