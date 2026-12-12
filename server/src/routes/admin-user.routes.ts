
import { Router } from "express";
import {
  getAdminUserList,
  updateUserStatus,
} from "../controllers/admin-user.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

const router = Router();

router.use(authenticate);
router.use(authorizeRoles("Admin"));

router.get("/", getAdminUserList);
router.patch("/:id/status", updateUserStatus);

export default router;
