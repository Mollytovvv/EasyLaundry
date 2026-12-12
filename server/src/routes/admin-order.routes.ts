
import { Router } from "express";
import {
  getAdminOrderList,
  updateOrderStatus,
} from "../controllers/admin-order.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

const router = Router();

router.use(authenticate);
router.use(authorizeRoles("Admin"));

router.get("/", getAdminOrderList);
router.patch("/:id/status", updateOrderStatus);

export default router;
