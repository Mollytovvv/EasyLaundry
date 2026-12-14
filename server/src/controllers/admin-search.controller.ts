
import type { Request, Response } from "express";
import { searchAdminRecords } from "../services/admin-search.service.js";

export async function searchAdmin(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const query =
      typeof req.query.q === "string" ? req.query.q.trim() : "";

    if (query.length < 2) {
      res.status(400).json({
        success: false,
        message: "Enter at least 2 characters to search.",
      });
      return;
    }

    if (query.length > 100) {
      res.status(400).json({
        success: false,
        message: "Search query is too long.",
      });
      return;
    }

    const results = await searchAdminRecords(query);

    const count = Object.values(results).reduce(
      (total, group) => total + group.length,
      0
    );

    res.status(200).json({
      success: true,
      message: "Search completed successfully.",
      data: {
        results,
        count,
      },
    });
  } catch (error) {
    console.error("Admin global search failed:", error);

    res.status(500).json({
      success: false,
      message: "Unable to complete the search.",
    });
  }
}
