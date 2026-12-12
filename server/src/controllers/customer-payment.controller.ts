
import type { Request, Response } from "express";
import {
  getCustomerPaymentDetails,
  CustomerPaymentError,
} from "../services/customer-payment.service.js";

export async function getCustomerPayment(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const customerId = req.auth?.userId;
    const orderId = Number(req.params.id);

    if (!customerId) {
      res.status(401).json({
        success: false,
        message: "Authentication is required.",
      });
      return;
    }

    if (!Number.isInteger(orderId) || orderId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
      return;
    }

    const payment = await getCustomerPaymentDetails(
      customerId,
      orderId
    );

    res.status(200).json({
      success: true,
      message: "Payment details retrieved successfully.",
      data: {
        payment,
      },
    });
  } catch (error) {
    if (error instanceof CustomerPaymentError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Customer payment retrieval failed:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve payment details.",
    });
  }
}
