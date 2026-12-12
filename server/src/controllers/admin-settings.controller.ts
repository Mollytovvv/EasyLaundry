
import type { Request, Response } from "express";

import {
  getBusinessSettings,
  updateBusinessSettings,
  type UpdateBusinessSettingsInput,
} from "../services/admin-settings.service.js";

export async function getAdminSettings(
  _req: Request,
  res: Response
): Promise<void> {
  try {
    const settings = await getBusinessSettings();

    res.status(200).json({
      success: true,
      message: "Business settings retrieved successfully.",
      data: settings,
    });
  } catch (error) {
    console.error("Failed to retrieve business settings:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve business settings.",
    });
  }
}

export async function saveAdminSettings(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const adminId = req.auth?.userId;

    if (!adminId) {
      res.status(401).json({
        success: false,
        message: "Administrator authentication is required.",
      });
      return;
    }

    const body = req.body as Partial<UpdateBusinessSettingsInput>;

    const businessName =
      typeof body.businessName === "string"
        ? body.businessName.trim()
        : "";

    const businessEmail =
      typeof body.businessEmail === "string"
        ? body.businessEmail.trim().toLowerCase()
        : "";

    const businessPhone =
      typeof body.businessPhone === "string"
        ? body.businessPhone.trim()
        : "";

    const businessAddress =
      typeof body.businessAddress === "string"
        ? body.businessAddress.trim()
        : "";

    if (!businessName || businessName.length > 150) {
      res.status(400).json({
        success: false,
        message: "Business name is required and must not exceed 150 characters.",
      });
      return;
    }

    if (
      !businessEmail ||
      businessEmail.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(businessEmail)
    ) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid business email address.",
      });
      return;
    }

    if (businessPhone.length > 20) {
      res.status(400).json({
        success: false,
        message: "Business phone must not exceed 20 characters.",
      });
      return;
    }

    if (businessAddress.length > 500) {
      res.status(400).json({
        success: false,
        message: "Business address must not exceed 500 characters.",
      });
      return;
    }

    const input: UpdateBusinessSettingsInput = {
      businessName,
      businessEmail,
      businessPhone,
      businessAddress,
    };

    const settings = await updateBusinessSettings(input, adminId);

    res.status(200).json({
      success: true,
      message: "Business settings updated successfully.",
      data: settings,
    });
  } catch (error) {
    console.error("Failed to update business settings:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update business settings.",
    });
  }
}
