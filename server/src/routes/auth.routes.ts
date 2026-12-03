
import { Router } from "express";

import {
  register,
  verifyEmailAddress,
  resendVerification,
  login,
  forgotPasswordRequest,
  resetPasswordRequest,
} from "../controllers/auth.controller.js";

const router = Router();

router.post("/register", register);
router.post("/verify-email", verifyEmailAddress);
router.post("/resend-verification", resendVerification);
router.post("/login", login);
router.post("/forgot-password", forgotPasswordRequest);
router.post("/reset-password", resetPasswordRequest);

export default router;
