
import type { Request, Response } from "express";
import {
  submitCustomerReceipt,
  ReceiptSubmissionError,
} from "../services/payment.service.js";
import { validateReceiptImage } from "../utils/receipt-validation.js";

export async function submitReceipt(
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

    if (!req.file) {
      res.status(400).json({
        success: false,
        message: "Please select a receipt image.",
      });
      return;
    }

    const validatedReceipt = await validateReceiptImage(
      req.file.buffer
    );

    const result = await submitCustomerReceipt(
      customerId,
      orderId,
      req.file.buffer,
      validatedReceipt
    );

    res.status(201).json({
      success: true,
      message: "Receipt submitted successfully. Your payment is now awaiting verification.",
      data: {
        receipt: result,
      },
    });
  } catch (error) {
    if (error instanceof ReceiptSubmissionError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Receipt submission failed:", error);

    res.status(500).json({
      success: false,
      message: "Unable to submit your receipt. Please try again later.",
    });
  }
}
