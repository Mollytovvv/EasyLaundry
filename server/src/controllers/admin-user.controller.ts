
import type { Request, Response } from "express";
import {
  AdminUserError,
  getAdminUsers,
  updateAdminUserStatus,
} from "../services/admin-user.service.js";

export async function getAdminUserList(
  _req: Request,
  res: Response
): Promise<void> {
  try {
    const users = await getAdminUsers();

    res.status(200).json({
      success: true,
      message: "Users retrieved successfully.",
      data: {
        users,
        count: users.length,
      },
    });
  } catch (error) {
    console.error("Failed to retrieve admin users:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve users.",
    });
  }
}

export async function updateUserStatus(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const userId = Number(req.params.id);
    const { status } = req.body as {
      status?: "Active" | "Inactive";
    };

    if (!Number.isInteger(userId) || userId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
      return;
    }

    if (status !== "Active" && status !== "Inactive") {
      res.status(400).json({
        success: false,
        message: "A valid account status is required.",
      });
      return;
    }

    const result = await updateAdminUserStatus({
      userId,
      status,
    });

    res.status(200).json({
      success: true,
      message: "Account status updated successfully.",
      data: {
        user: result,
      },
    });
  } catch (error) {
    if (error instanceof AdminUserError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Failed to update user status:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update account status.",
    });
  }
}
