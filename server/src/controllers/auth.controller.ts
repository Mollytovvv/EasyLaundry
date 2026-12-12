
import type { Request, Response } from "express";
import { z } from "zod";

import {
  AuthServiceError,
  registerUser,
  verifyEmail,
  resendVerificationEmail,
  loginUser,
  loginWithGoogle,
  registerWithGoogle,
  forgotPassword,
  resetPassword,
} from "../services/auth.service.js";

// --------------------------------------------------
// Validation Schemas
// --------------------------------------------------

const emailSchema = z
  .string()
  .trim()
  .email("Please provide a valid email address.")
  .max(254, "Email address is too long.");

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters long.")
  .max(72, "Password must not exceed 72 characters.");

const tokenSchema = z
  .string()
  .regex(/^[a-f0-9]{64}$/i, "Invalid or malformed token.");

const registerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, "Full name is required.")
    .max(150, "Full name must not exceed 150 characters."),

  email: emailSchema,

  password: passwordSchema,

  phone: z
    .string()
    .trim()
    .max(20, "Phone number must not exceed 20 characters.")
    .optional()
    .or(z.literal("")),
});

const verifyEmailSchema = z.object({
  token: tokenSchema,
});

const resendVerificationSchema = z.object({
  email: emailSchema,
});

const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required."),
});

const googleLoginSchema = z.object({
  credential: z
    .string()
    .min(1, "Google credential is required.")
    .max(10000, "Google credential is invalid."),
});

const googleRegisterSchema = z.object({
  credential: z
    .string()
    .min(1, "Google credential is required.")
    .max(10000, "Google credential is invalid."),
});

const forgotPasswordSchema = z.object({
  email: emailSchema,
});

const resetPasswordSchema = z.object({
  token: tokenSchema,
  password: passwordSchema,
});

// --------------------------------------------------
// Response Helpers
// --------------------------------------------------

function validateRequest<T>(
  schema: z.ZodType<T>,
  body: unknown,
  res: Response
): T | null {
  const result = schema.safeParse(body);

  if (!result.success) {
    res.status(400).json({
      success: false,
      message: "Please check your submitted information.",
      errors: result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });

    return null;
  }

  return result.data;
}

function handleError(error: unknown, res: Response): void {
  if (error instanceof AuthServiceError) {
    res.status(error.statusCode).json({
      success: false,
      code: error.code,
      message: error.message,
    });

    return;
  }

  console.error("Authentication controller error:", error);

  res.status(500).json({
    success: false,
    message: "An unexpected server error occurred.",
  });
}

// --------------------------------------------------
// Current User
// GET /api/auth/me
// --------------------------------------------------

export async function getCurrentUser(
  req: Request,
  res: Response
): Promise<void> {
  if (!req.auth) {
    res.status(401).json({
      success: false,
      message: "Authentication is required.",
    });
    return;
  }

  res.status(200).json({
    success: true,
    message: "Authenticated user retrieved successfully.",
    data: {
      user: req.auth,
    },
  });
}

// --------------------------------------------------
// Register
// POST /api/auth/register
// --------------------------------------------------

export async function register(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const data = validateRequest(registerSchema, req.body, res);

    if (!data) return;

    const result = await registerUser({
      fullName: data.fullName,
      email: data.email,
      password: data.password,
      phone: data.phone || undefined,
    });

    res.status(201).json({
      success: true,
      message: result.message,
      data: {
        userId: result.userId,
        email: result.email,
        verificationEmailSent: result.verificationEmailSent,
      },
    });
  } catch (error) {
    handleError(error, res);
  }
}

// --------------------------------------------------
// Verify Email
// POST /api/auth/verify-email
// --------------------------------------------------

export async function verifyEmailAddress(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const data = validateRequest(verifyEmailSchema, req.body, res);

    if (!data) return;

    const result = await verifyEmail(data.token);

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    handleError(error, res);
  }
}

// --------------------------------------------------
// Resend Verification Email
// POST /api/auth/resend-verification
// --------------------------------------------------

export async function resendVerification(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const data = validateRequest(
      resendVerificationSchema,
      req.body,
      res
    );

    if (!data) return;

    const result = await resendVerificationEmail(data.email);

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    handleError(error, res);
  }
}

// --------------------------------------------------
// Login
// POST /api/auth/login
// --------------------------------------------------

export async function login(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const data = validateRequest(loginSchema, req.body, res);

    if (!data) return;

    const result = await loginUser({
      email: data.email,
      password: data.password,
    });

    res.status(200).json({
      success: true,
      message: "Login successful.",
      data: {
        accessToken: result.accessToken,
        tokenType: result.tokenType,
        expiresIn: result.expiresIn,
        user: result.user,
      },
    });
  } catch (error) {
    handleError(error, res);
  }
}

// --------------------------------------------------
// Google Login
// POST /api/auth/google
// --------------------------------------------------

export async function googleLogin(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const data = validateRequest(
      googleLoginSchema,
      req.body,
      res
    );

    if (!data) return;

    const result = await loginWithGoogle(data.credential);

    res.status(200).json({
      success: true,
      message: "Google login successful.",
      data: {
        accessToken: result.accessToken,
        tokenType: result.tokenType,
        expiresIn: result.expiresIn,
        user: result.user,
      },
    });
  } catch (error) {
    handleError(error, res);
  }
}

// --------------------------------------------------
// Google Register
// POST /api/auth/google/register
// --------------------------------------------------

export async function googleRegister(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const data = validateRequest(
      googleRegisterSchema,
      req.body,
      res
    );

    if (!data) return;

    const result = await registerWithGoogle(data.credential);

    res.status(201).json({
      success: true,
      message: "Google account registered successfully.",
      data: {
        accessToken: result.accessToken,
        tokenType: result.tokenType,
        expiresIn: result.expiresIn,
        user: result.user,
      },
    });
  } catch (error) {
    handleError(error, res);
  }
}

// --------------------------------------------------
// Forgot Password
// POST /api/auth/forgot-password
// --------------------------------------------------

export async function forgotPasswordRequest(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const data = validateRequest(
      forgotPasswordSchema,
      req.body,
      res
    );

    if (!data) return;

    const result = await forgotPassword(data.email);

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    handleError(error, res);
  }
}

// --------------------------------------------------
// Reset Password
// POST /api/auth/reset-password
// --------------------------------------------------

export async function resetPasswordRequest(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const data = validateRequest(
      resetPasswordSchema,
      req.body,
      res
    );

    if (!data) return;

    const result = await resetPassword({
      token: data.token,
      password: data.password,
    });

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    handleError(error, res);
  }
}
