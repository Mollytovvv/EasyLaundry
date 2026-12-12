
import type { Request, Response } from "express";
import {
  AdminOrderError,
  getAdminOrders,
  updateAdminOrderStatus,
  type AdminOrderStatus,
} from "../services/admin-order.service.js";

export async function getAdminOrderList(
  _req: Request,
  res: Response
): Promise<void> {
  try {
    const orders = await getAdminOrders();

    res.status(200).json({
      success: true,
      message: "Admin orders retrieved successfully.",
      data: {
        orders,
        count: orders.length,
      },
    });
  } catch (error) {
    console.error("Failed to retrieve admin orders:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve orders.",
    });
  }
}

export async function updateOrderStatus(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const orderId = Number(req.params.id);
    const adminId = req.auth?.userId;
    const { status } = req.body as { status?: AdminOrderStatus };

    if (!Number.isInteger(orderId) || orderId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
      return;
    }

    if (!adminId) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    if (typeof status !== "string") {
      res.status(400).json({
        success: false,
        message: "A valid order status is required.",
      });
      return;
    }

    const result = await updateAdminOrderStatus({
      orderId,
      adminId,
      status,
    });

    res.status(200).json({
      success: true,
      message: "Order status updated successfully.",
      data: {
        order: result,
      },
    });
  } catch (error) {
    if (error instanceof AdminOrderError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Failed to update order status:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update order status.",
    });
  }
}
