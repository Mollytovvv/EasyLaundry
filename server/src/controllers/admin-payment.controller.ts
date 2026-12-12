
import type { Request, Response } from "express";
import {
  getAdminOrderReceipt,
  getPendingPayments,
  verifyCustomerPayment,
  AdminPaymentError,
} from "../services/admin-payment.service.js";

const ALLOWED_RECEIPT_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

// --------------------------------------------------
// Get Pending Payments
// GET /api/admin/payments/pending
// --------------------------------------------------

export async function getPendingPaymentList(
  _req: Request,
  res: Response
): Promise<void> {
  try {
    const payments = await getPendingPayments();

    res.status(200).json({
      success: true,
      message: "Pending payments retrieved successfully.",
      data: {
        payments,
        count: payments.length,
      },
    });
  } catch (error) {
    console.error("Pending payment retrieval failed:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve pending payments.",
    });
  }
}

// --------------------------------------------------
// Get Order Receipt
// GET /api/admin/payments/orders/:id/receipt
// --------------------------------------------------

export async function getOrderReceipt(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const orderId = Number(req.params.id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
      return;
    }

    const receipt = await getAdminOrderReceipt(orderId);

    if (!ALLOWED_RECEIPT_MIME_TYPES.includes(receipt.mimeType)) {
      res.status(500).json({
        success: false,
        message: "The receipt has an unsupported image format.",
      });
      return;
    }

    const safeFileName = receipt.fileName
      .replace(/[\r\n"]/g, "")
      .replace(/[\\/]/g, "");

    res.setHeader("Content-Type", receipt.mimeType);
    res.setHeader("Content-Length", receipt.fileSize);
    res.setHeader(
      "Content-Disposition",
      `inline; filename="${safeFileName}"`
    );
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "private, no-store");

    res.sendFile(receipt.absolutePath, (error) => {
      if (error) {
        console.error("Receipt delivery failed:", error);

        if (!res.headersSent) {
          res.status(500).json({
            success: false,
            message: "Unable to display the receipt.",
          });
        } else {
          res.destroy();
        }
      }
    });
  } catch (error) {
    if (error instanceof AdminPaymentError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Admin receipt retrieval failed:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve the receipt.",
    });
  }
}

// --------------------------------------------------
// Approve or Reject Payment
// POST /api/admin/payments/orders/:id/verify
// --------------------------------------------------

export async function verifyPayment(
  req: Request,
  res: Response
): Promise<void> {
  try {
    const adminId = req.auth?.userId;
    const orderId = Number(req.params.id);

    if (!adminId) {
      res.status(401).json({
        success: false,
        message: "Admin authentication is required.",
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

    const { decision, rejectionReason } = req.body ?? {};

    if (decision !== "Approved" && decision !== "Rejected") {
      res.status(400).json({
        success: false,
        message: "Decision must be Approved or Rejected.",
      });
      return;
    }

    if (
      rejectionReason !== undefined &&
      rejectionReason !== null &&
      typeof rejectionReason !== "string"
    ) {
      res.status(400).json({
        success: false,
        message: "Rejection reason must be a valid string.",
      });
      return;
    }

    const result = await verifyCustomerPayment({
      orderId,
      adminId,
      decision,
      rejectionReason,
    });

    res.status(200).json({
      success: true,
      message:
        decision === "Approved"
          ? "Payment approved successfully."
          : "Payment rejected successfully.",
      data: {
        verification: result,
      },
    });
  } catch (error) {
    if (error instanceof AdminPaymentError) {
      res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
      return;
    }

    console.error("Payment verification failed:", error);

    res.status(500).json({
      success: false,
      message: "Unable to process payment verification.",
    });
  }
}
