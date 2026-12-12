
import type { Request, Response } from "express";
import { z } from "zod";

import {
  AccountServiceError,
  getAccountProfile,
  updateAccountProfile,
  changeAccountPassword,
} from "../services/account.service.js";

const updateProfileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, "Full name is required.")
    .max(150, "Full name must not exceed 150 characters."),

  phone: z
    .string()
    .trim()
    .max(20, "Phone number must not exceed 20 characters.")
    .nullable()
    .optional(),
});

const changePasswordSchema = z.object({
  currentPassword: z
    .string()
    .min(1, "Current password is required.")
    .max(72),

  newPassword: z
    .string()
    .min(8, "New password must be at least 8 characters long.")
    .max(72, "New password must not exceed 72 characters."),
});

function handleError(error: unknown, res: Response): void {
  if (error instanceof AccountServiceError) {
    res.status(error.statusCode).json({
      success: false,
      code: error.code,
      message: error.message,
    });

    return;
  }

  console.error("Account controller error:", error);

  res.status(500).json({
    success: false,
    message: "An unexpected server error occurred.",
  });
}

function getAuthenticatedUserId(req: Request): number | null {
  return req.auth?.userId ?? null;
}

export async function getMyAccount(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const userId = getAuthenticatedUserId(req);

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Authentication is required.",
      });
      return;
    }

    const profile = await getAccountProfile(userId);

    res.status(200).json({
      success: true,
      message: "Account profile retrieved successfully.",
      data: {
        profile,
      },
    });
  } catch (error) {
    handleError(error, res);
  }
}

export async function updateMyAccount(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const userId = getAuthenticatedUserId(req);

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Authentication is required.",
      });
      return;
    }

    const parsed = updateProfileSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: "Please check your submitted information.",
        errors: parsed.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
      return;
    }

    const profile = await updateAccountProfile({
      userId,
      fullName: parsed.data.fullName,
      phone: parsed.data.phone ?? null,
    });

    res.status(200).json({
      success: true,
      message: "Your account information has been updated.",
      data: {
        profile,
      },
    });
  } catch (error) {
    handleError(error, res);
  }
}

export async function changeMyPassword(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const userId = getAuthenticatedUserId(req);

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Authentication is required.",
      });
      return;
    }

    const parsed = changePasswordSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(400).json({
        success: false,
        message: "Please check your submitted information.",
        errors: parsed.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
      return;
    }

    await changeAccountPassword({
      userId,
      currentPassword: parsed.data.currentPassword,
      newPassword: parsed.data.newPassword,
    });

    res.status(200).json({
      success: true,
      message: "Your password has been updated successfully.",
    });
  } catch (error) {
    handleError(error, res);
  }
}
