
import { Router } from "express";
import { getAdminScheduleList } from "../controllers/admin-schedule.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

const router = Router();

router.use(authenticate);
router.use(authorizeRoles("Admin"));

router.get("/", getAdminScheduleList);

export default router;
