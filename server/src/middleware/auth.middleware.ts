
import type { Request, Response, NextFunction } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";

import { getDatabase } from "../config/postgres.js";

export interface AuthenticatedUser {
  userId: number;
  fullName: string;
  email: string;
  role: string;
}

declare global {
  namespace Express {
    interface Request {
      auth?: AuthenticatedUser;
    }
  }
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error(
      "JWT_SECRET must be configured with at least 32 characters."
    );
  }

  return secret;
}

export async function authenticate(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
      res.status(401).json({
        success: false,
        code: "AUTH_TOKEN_REQUIRED",
        message: "Authentication is required to access this resource.",
      });
      return;
    }

    const token = authorization.slice(7).trim();

    if (!token) {
      res.status(401).json({
        success: false,
        code: "AUTH_TOKEN_REQUIRED",
        message: "Authentication token is missing.",
      });
      return;
    }

    let decoded: string | JwtPayload;

    try {
      decoded = jwt.verify(token, getJwtSecret());
    } catch (error) {
      if (
        error instanceof jwt.TokenExpiredError ||
        error instanceof jwt.JsonWebTokenError
      ) {
        res.status(401).json({
          success: false,
          code:
            error instanceof jwt.TokenExpiredError
              ? "TOKEN_EXPIRED"
              : "INVALID_TOKEN",
          message:
            error instanceof jwt.TokenExpiredError
              ? "Your session has expired. Please sign in again."
              : "Your authentication token is invalid.",
        });
        return;
      }

      throw error;
    }

    if (
      typeof decoded === "string" ||
      typeof decoded.userId !== "number" ||
      typeof decoded.email !== "string"
    ) {
      res.status(401).json({
        success: false,
        code: "INVALID_TOKEN_PAYLOAD",
        message: "Your authentication token is invalid.",
      });
      return;
    }

    const pool = getDatabase();

    const result = await pool.query(
      `
        SELECT
          "UserId",
          "FullName",
          "Email",
          "UserRole",
          "AccountStatus",
          "IsEmailVerified"
        FROM public."Users"
        WHERE "UserId" = $1
      `,
      [decoded.userId]
    );

    if (result.rows.length === 0) {
      res.status(401).json({
        success: false,
        code: "USER_NOT_FOUND",
        message: "The account associated with this session no longer exists.",
      });
      return;
    }

    const user = result.rows[0];

    if (
      user.AccountStatus !== "Active" ||
      !user.IsEmailVerified
    ) {
      res.status(403).json({
        success: false,
        code: "ACCOUNT_NOT_ACTIVE",
        message: "Your account is inactive or not verified.",
      });
      return;
    }

    req.auth = {
      userId: user.UserId,
      fullName: user.FullName,
      email: user.Email,
      role: user.UserRole,
    };

    next();
  } catch (error) {
    console.error("Authentication middleware error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to authenticate this request.",
    });
  }
}
