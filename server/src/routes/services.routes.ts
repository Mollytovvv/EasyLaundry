
import { Router } from "express";
import {
  changeServiceStatus,
  createServiceRecord,
  deleteService,
  getService,
  getServices,
  updateServiceRecord,
} from "../controllers/services.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

const router = Router();

// All service endpoints require authentication.
router.use(authenticate);

// Read services
router.get("/", getServices);
router.get("/:id", getService);

// Admin-only service management
router.post("/", authorizeRoles("Admin"), createServiceRecord);
router.put("/:id", authorizeRoles("Admin"), updateServiceRecord);
router.patch("/:id/status", authorizeRoles("Admin"), changeServiceStatus);

// Soft delete: deactivates the service instead of permanently deleting it.
router.delete("/:id", authorizeRoles("Admin"), deleteService);

export default router;
