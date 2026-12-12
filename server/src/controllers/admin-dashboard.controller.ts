
import type { Request, Response } from "express";
import { getAdminDashboardData } from "../services/admin-dashboard.service.js";

export async function getAdminDashboard(
  _req: Request,
  res: Response
): Promise<void> {
  try {
    const dashboard = await getAdminDashboardData();

    res.status(200).json({
      success: true,
      message: "Admin dashboard data retrieved successfully.",
      data: dashboard,
    });
  } catch (error) {
    console.error("Failed to retrieve admin dashboard:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve dashboard data.",
    });
  }
}
