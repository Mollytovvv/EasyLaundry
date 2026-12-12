
import { Router } from "express";

import {
  register,
  verifyEmailAddress,
  resendVerification,
  login,
  googleLogin,
  googleRegister,
  forgotPasswordRequest,
  resetPasswordRequest,
  getCurrentUser,
} from "../controllers/auth.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();

// Local authentication
router.post("/register", register);
router.post("/verify-email", verifyEmailAddress);
router.post("/resend-verification", resendVerification);
router.post("/login", login);

// Google authentication
router.post("/google", googleLogin);
router.post("/google/register", googleRegister);

// Password recovery
router.post("/forgot-password", forgotPasswordRequest);
router.post("/reset-password", resetPasswordRequest);

// Current authenticated user
router.get("/me", authenticate, getCurrentUser);

export default router;
