
import type { Request, Response } from "express";
import { getAdminSchedules } from "../services/admin-schedule.service.js";

export async function getAdminScheduleList(
  _req: Request,
  res: Response
): Promise<void> {
  try {
    const schedules = await getAdminSchedules();

    res.status(200).json({
      success: true,
      message: "Schedules retrieved successfully.",
      data: {
        schedules,
        count: schedules.length,
      },
    });
  } catch (error) {
    console.error("Unable to retrieve schedules.", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve schedules.",
    });
  }
}
