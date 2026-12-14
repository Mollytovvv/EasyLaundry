import { Router } from "express";
import { searchAdmin } from "../controllers/admin-search.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

const router = Router();

router.use(authenticate);
router.use(authorizeRoles("Admin"));

router.get("/", searchAdmin);

export default router;