
import type { Request, Response, NextFunction } from "express";

type UserRole = "Customer" | "Staff" | "Admin";

export function authorizeRoles(...allowedRoles: UserRole[]) {
  return (
    req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    if (!req.auth) {
      res.status(401).json({
        success: false,
        code: "AUTHENTICATION_REQUIRED",
        message: "Please sign in to access this resource.",
      });
      return;
    }

    const userRole = req.auth.role.toLowerCase();

    const isAuthorized = allowedRoles.some(
      (role) => role.toLowerCase() === userRole
    );

    if (!isAuthorized) {
      res.status(403).json({
        success: false,
        code: "INSUFFICIENT_PERMISSIONS",
        message: "You do not have permission to access this resource.",
      });
      return;
    }

    next();
  };
}
