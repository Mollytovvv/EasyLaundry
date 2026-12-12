
import { Router } from "express";

import {
  getMyAccount,
  updateMyAccount,
  changeMyPassword,
} from "../controllers/account.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();

router.use(authenticate);

router.get("/", getMyAccount);
router.put("/profile", updateMyAccount);
router.put("/password", changeMyPassword);

export default router;
