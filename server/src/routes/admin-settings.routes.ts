
import { Router } from "express";

import {
  getAdminSettings,
  saveAdminSettings,
} from "../controllers/admin-settings.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

const router = Router();

router.use(authenticate);
router.use(authorizeRoles("Admin"));

router.get("/", getAdminSettings);
router.put("/", saveAdminSettings);

export default router;
