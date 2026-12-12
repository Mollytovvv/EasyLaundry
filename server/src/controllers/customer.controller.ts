
import type { Request, Response } from "express";

import {
  createCustomerOrder,
  CustomerOrderError,
  getCustomerDashboard,
  getCustomerOrders,
  getCustomerOrderById,
} from "../services/customer.service.js";

// --------------------------------------------------
// Customer Dashboard
// GET /api/customer/dashboard
// --------------------------------------------------

export async function getDashboard(
  req: Request,
  res: Response
): Promise<void> {
  try {
    if (!req.auth) {
      res.status(401).json({
        success: false,
        message: "Authentication is required.",
      });
      return;
    }

    const dashboard = await getCustomerDashboard(
      req.auth.userId,
      req.auth.fullName,
      req.auth.email
    );

    res.status(200).json({
      success: true,
      message: "Customer dashboard retrieved successfully.",
      data: dashboard,
    });
  } catch (error) {
    console.error("Customer dashboard controller error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve your dashboard information.",
    });
  }
}

// --------------------------------------------------
// Get Customer Orders
// GET /api/customer/orders
// --------------------------------------------------

export async function getOrders(
  req: Request,
  res: Response
): Promise<void> {
  try {
    if (!req.auth) {
      res.status(401).json({
        success: false,
        message: "Authentication is required.",
      });
      return;
    }

    const orders = await getCustomerOrders(req.auth.userId);

    res.status(200).json({
      success: true,
      message: "Customer orders retrieved successfully.",
      data: {
        orders,
      },
    });
  } catch (error) {
    console.error("Customer orders controller error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve your orders.",
    });
  }
}

// --------------------------------------------------
// Get Customer Order Details
// GET /api/customer/orders/:id
// --------------------------------------------------

export async function getOrderDetails(
  req: Request,
  res: Response
): Promise<void> {
  try {
    console.log("[Order Controller] Request received.");

    if (!req.auth) {
      res.status(401).json({
        success: false,
        message: "Authentication is required.",
      });
      return;
    }

    const orderId = Number(req.params.id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid order ID.",
      });
      return;
    }

    console.log("[Order Controller] Fetching order:", orderId);

    const order = await getCustomerOrderById(
      req.auth.userId,
      orderId
    );

    console.log(
      "[Order Controller] Service returned:",
      Boolean(order)
    );

    if (!order) {
      res.status(404).json({
        success: false,
        message: "Order not found.",
      });
      return;
    }

    console.log("[Order Controller] Sending response.");

    res.status(200).json({
      success: true,
      message: "Order details retrieved successfully.",
      data: {
        order,
      },
    });

    console.log("[Order Controller] Response sent.");
  } catch (error) {
    console.error(
      "Customer order details controller error:",
      error
    );

    res.status(500).json({
      success: false,
      message: "Unable to retrieve the order details.",
    });
  }
}

// --------------------------------------------------
// Create Customer Order
// POST /api/customer/orders
// --------------------------------------------------

export async function createOrder(
  req: Request,
  res: Response
): Promise<void> {
  try {
    if (!req.auth) {
      res.status(401).json({
        success: false,
        message: "Authentication is required.",
      });
      return;
    }

    const {
      selectedServices,
      pickupAddress,
      pickupDate,
      pickupTimeSlot,
      specialInstructions,
    } = req.body ?? {};

    if (
      !Array.isArray(selectedServices) ||
      typeof pickupAddress !== "string" ||
      typeof pickupDate !== "string" ||
      typeof pickupTimeSlot !== "string" ||
      (
        specialInstructions !== undefined &&
        specialInstructions !== null &&
        typeof specialInstructions !== "string"
      )
    ) {
      res.status(400).json({
        success: false,
        message: "Please provide valid booking information.",
      });
      return;
    }

    const order = await createCustomerOrder(
      req.auth.userId,
      {
        selectedServices,
        pickupAddress,
        pickupDate,
        pickupTimeSlot,
        specialInstructions,
      }
    );

    res.status(201).json({
      success: true,
      message: "Your laundry order has been created successfully.",
      data: {
        order,
      },
    });
  } catch (error) {
    if (error instanceof CustomerOrderError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Create customer order controller error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to create your order. Please try again.",
    });
  }
}
