
import { Router } from "express";
import { getAdminDashboard } from "../controllers/admin-dashboard.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

const router = Router();

router.use(authenticate);
router.use(authorizeRoles("Admin"));

router.get("/", getAdminDashboard);

export default router;
