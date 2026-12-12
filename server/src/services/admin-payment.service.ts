
import type { PoolClient } from "pg";
import { getDatabase } from "../config/postgres.js";
import path from "node:path";
import { stat } from "node:fs/promises";
import {
  createNotification,
  updateNotificationEmailStatus,
} from "./notification.service.js";
import { sendOrderStatusEmail } from "./email.service.js";
import { emitNotificationToUser } from "../sockets/notification.socket.js";

export class AdminPaymentError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "AdminPaymentError";
    this.statusCode = statusCode;
  }
}

export interface AdminReceiptFile {
  absolutePath: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
}

export interface PendingPayment {
  orderId: number;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  amount: number;
  paymentStatus: string;
  submittedAt: Date | null;
  receiptFileName: string | null;
  receiptMimeType: string | null;
  receiptFileSize: number | null;
}

export interface VerifyPaymentInput {
  orderId: number;
  adminId: number;
  decision: "Approved" | "Rejected";
  rejectionReason?: string;
}

export interface VerifyPaymentResult {
  verificationId: number;
  paymentId: number;
  orderId: number;
  decision: "Approved" | "Rejected";
  paymentStatus: "Verified" | "Rejected";
  verifiedAt: Date;
}

const STORAGE_ROOT = path.resolve(
  process.env.RECEIPT_STORAGE_DIR ||
    path.join(process.cwd(), "private-uploads")
);

const RECEIPT_DIRECTORY = path.join(STORAGE_ROOT, "receipts");

// --------------------------------------------------
// Get Pending Payments
// --------------------------------------------------

export async function getPendingPayments(): Promise<PendingPayment[]> {
  const pool = getDatabase();

  const result = await pool.query(`
    SELECT
      o."OrderId" AS "orderId",
      o."OrderNumber" AS "orderNumber",
      u."FullName" AS "customerName",
      u."Email" AS "customerEmail",
      p."Amount" AS "amount",
      p."PaymentStatus" AS "paymentStatus",
      p."SubmittedAt" AS "submittedAt",
      receipt."FileName" AS "receiptFileName",
      receipt."MimeType" AS "receiptMimeType",
      receipt."FileSize" AS "receiptFileSize"
    FROM public."Payments" p
    INNER JOIN public."Orders" o
      ON o."OrderId" = p."OrderId"
    INNER JOIN public."Users" u
      ON u."UserId" = o."CustomerId"
    LEFT JOIN LATERAL (
      SELECT
        pr."FileName",
        pr."MimeType",
        pr."FileSize"
      FROM public."PaymentReceipts" pr
      WHERE
        pr."PaymentId" = p."PaymentId"
        AND pr."IsLatest" = TRUE
      ORDER BY pr."UploadedAt" DESC
      LIMIT 1
    ) receipt ON TRUE
    WHERE p."PaymentStatus" = 'For Verification'
    ORDER BY p."SubmittedAt" ASC;
  `);

  return result.rows.map((payment) => ({
    orderId: Number(payment.orderId),
    orderNumber: payment.orderNumber,
    customerName: payment.customerName,
    customerEmail: payment.customerEmail,
    amount: Number(payment.amount),
    paymentStatus: payment.paymentStatus,
    submittedAt: payment.submittedAt ?? null,
    receiptFileName: payment.receiptFileName ?? null,
    receiptMimeType: payment.receiptMimeType ?? null,
    receiptFileSize:
      payment.receiptFileSize === null ||
      payment.receiptFileSize === undefined
        ? null
        : Number(payment.receiptFileSize),
  }));
}

// --------------------------------------------------
// Get Admin Order Receipt
// --------------------------------------------------

export async function getAdminOrderReceipt(
  orderId: number
): Promise<AdminReceiptFile> {
  if (!Number.isInteger(orderId) || orderId <= 0) {
    throw new AdminPaymentError("Invalid order ID.");
  }

  const pool = getDatabase();

  const result = await pool.query(
    `
      SELECT
        pr."StoragePath",
        pr."FileName",
        pr."MimeType",
        pr."FileSize"
      FROM public."PaymentReceipts" pr
      INNER JOIN public."Payments" p
        ON p."PaymentId" = pr."PaymentId"
      WHERE
        p."OrderId" = $1
        AND pr."IsLatest" = TRUE
      ORDER BY pr."UploadedAt" DESC
      LIMIT 1;
    `,
    [orderId]
  );

  const receipt = result.rows[0];

  if (!receipt) {
    throw new AdminPaymentError(
      "No receipt was found for this order.",
      404
    );
  }

  const normalizedPath = path.posix.normalize(
    receipt.StoragePath
  );

  if (
    normalizedPath !== receipt.StoragePath ||
    normalizedPath.startsWith("..") ||
    path.posix.isAbsolute(normalizedPath) ||
    !normalizedPath.startsWith("receipts/")
  ) {
    throw new AdminPaymentError(
      "Invalid receipt storage reference.",
      500
    );
  }

  const fileName = normalizedPath.slice("receipts/".length);

  if (!fileName || fileName.includes("/")) {
    throw new AdminPaymentError(
      "Invalid receipt filename.",
      500
    );
  }

  const absolutePath = path.join(
    RECEIPT_DIRECTORY,
    fileName
  );

  try {
    const fileInfo = await stat(absolutePath);

    if (!fileInfo.isFile()) {
      throw new AdminPaymentError(
        "Receipt file is unavailable.",
        404
      );
    }

    return {
      absolutePath,
      fileName: receipt.FileName,
      mimeType: receipt.MimeType,
      fileSize: Number(receipt.FileSize),
    };
  } catch (error) {
    if (error instanceof AdminPaymentError) {
      throw error;
    }

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      throw new AdminPaymentError(
        "Receipt file could not be found.",
        404
      );
    }

    throw error;
  }
}

// --------------------------------------------------
// Approve or Reject Customer Payment
// --------------------------------------------------

export async function verifyCustomerPayment(
  input: VerifyPaymentInput
): Promise<VerifyPaymentResult> {
  const { orderId, adminId, decision } = input;
  const rejectionReason = input.rejectionReason?.trim() || null;

  if (
    !Number.isInteger(orderId) ||
    orderId <= 0 ||
    !Number.isInteger(adminId) ||
    adminId <= 0
  ) {
    throw new AdminPaymentError("Invalid order or admin ID.");
  }

  if (decision !== "Approved" && decision !== "Rejected") {
    throw new AdminPaymentError("Invalid payment decision.");
  }

  if (decision === "Rejected" && !rejectionReason) {
    throw new AdminPaymentError(
      "A rejection reason is required."
    );
  }

  if (rejectionReason && rejectionReason.length > 500) {
    throw new AdminPaymentError(
      "Rejection reason must not exceed 500 characters."
    );
  }

  const pool = getDatabase();
  const client: PoolClient = await pool.connect();

  let notificationId: number | null = null;

  let customerId = 0;
  let customerEmail = "";
  let customerName = "";
  let orderNumber = "";

  let verificationResult: VerifyPaymentResult;

  try {
    await client.query("BEGIN ISOLATION LEVEL SERIALIZABLE");

    // Lock the latest payment and its order while verification is in progress.
    const paymentResult = await client.query(
      `
        SELECT
          p."PaymentId",
          p."PaymentStatus",
          o."OrderStatus",
          o."OrderNumber",
          o."CustomerId",
          u."FullName" AS "CustomerName",
          u."Email" AS "CustomerEmail",
          EXISTS (
            SELECT 1
            FROM public."PaymentReceipts" pr
            WHERE
              pr."PaymentId" = p."PaymentId"
              AND pr."IsLatest" = TRUE
          ) AS "HasLatestReceipt"
        FROM public."Payments" p
        INNER JOIN public."Orders" o
          ON o."OrderId" = p."OrderId"
        INNER JOIN public."Users" u
          ON u."UserId" = o."CustomerId"
        WHERE o."OrderId" = $1
        ORDER BY p."CreatedAt" DESC
        LIMIT 1
        FOR UPDATE OF p, o;
      `,
      [orderId]
    );

    const payment = paymentResult.rows[0];

    if (!payment) {
      throw new AdminPaymentError(
        "Payment not found for this order.",
        404
      );
    }

    if (payment.PaymentStatus !== "For Verification") {
      throw new AdminPaymentError(
        "This payment is no longer awaiting verification."
      );
    }

    if (!payment.HasLatestReceipt) {
      throw new AdminPaymentError(
        "A latest uploaded receipt is required before verification."
      );
    }

    if (payment.OrderStatus !== "Awaiting Payment") {
      throw new AdminPaymentError(
        "This order is no longer awaiting payment."
      );
    }

    const paymentId = Number(payment.PaymentId);

    customerId = Number(payment.CustomerId);
    customerEmail = payment.CustomerEmail;
    customerName = payment.CustomerName;
    orderNumber = payment.OrderNumber;

    // Record the administrator's verification decision.
    const insertResult = await client.query(
      `
        INSERT INTO public."PaymentVerifications" (
          "PaymentId",
          "VerifiedBy",
          "Decision",
          "RejectionReason",
          "VerifiedAt"
        )
        VALUES (
          $1,
          $2,
          $3,
          $4,
          (CURRENT_TIMESTAMP AT TIME ZONE 'UTC')
        )
        RETURNING
          "VerificationId",
          "VerifiedAt";
      `,
      [
        paymentId,
        adminId,
        decision,
        decision === "Rejected" ? rejectionReason : null,
      ]
    );

    const verification = insertResult.rows[0];

    if (!verification) {
      throw new Error(
        "Failed to create the payment verification record."
      );
    }

    // Update the payment status.
    const paymentStatus =
      decision === "Approved" ? "Verified" : "Rejected";

    await client.query(
      `
        UPDATE public."Payments"
        SET
          "PaymentStatus" = $1,
          "UpdatedAt" = (CURRENT_TIMESTAMP AT TIME ZONE 'UTC')
        WHERE "PaymentId" = $2;
      `,
      [paymentStatus, paymentId]
    );

    // An approved payment confirms the order.
    if (decision === "Approved") {
      const updateOrderResult = await client.query(
        `
          UPDATE public."Orders"
          SET
            "OrderStatus" = 'Confirmed',
            "UpdatedAt" = (CURRENT_TIMESTAMP AT TIME ZONE 'UTC')
          WHERE
            "OrderId" = $1
            AND "OrderStatus" = 'Awaiting Payment';
        `,
        [orderId]
      );

      if (updateOrderResult.rowCount === 0) {
        throw new AdminPaymentError(
          "Order status could not be updated."
        );
      }

      // Record the order status change in its history.
      await client.query(
        `
          INSERT INTO public."OrderStatusHistory" (
            "OrderId",
            "ChangedBy",
            "PreviousStatus",
            "NewStatus",
            "Notes",
            "ChangedAt"
          )
          VALUES (
            $1,
            $2,
            $3,
            $4,
            $5,
            (CURRENT_TIMESTAMP AT TIME ZONE 'UTC')
          );
        `,
        [
          orderId,
          adminId,
          payment.OrderStatus,
          "Confirmed",
          "Payment verified by administrator.",
        ]
      );

      // Create the customer's notification in the same transaction.
      notificationId = await createNotification(client, {
        userId: customerId,
        orderId,
        title: "Payment verified — Order confirmed",
        message: `Your GCash payment for order ${orderNumber} has been verified. Your order is now Confirmed.`,
        notificationType: "OrderStatus",
      });
    }

    // Commit all verification changes together.
    await client.query("COMMIT");

    verificationResult = {
      verificationId: Number(verification.VerificationId),
      paymentId,
      orderId,
      decision,
      paymentStatus,
      verifiedAt: verification.VerifiedAt,
    };
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch (rollbackError) {
      console.error(
        "Payment verification rollback failed:",
        rollbackError
      );
    }

    throw error;
  } finally {
    client.release();
  }

  // Deliver the real-time notification after successful approval and commit.
  if (decision === "Approved" && notificationId !== null) {
    try {
      emitNotificationToUser(customerId, {
        notificationId,
      });
    } catch (error) {
      console.error(
        `[Socket.IO] Failed to notify customer ${customerId}:`,
        error
      );
    }
  }

  // Send confirmation email only after successful approval and commit.
  if (decision === "Approved" && notificationId !== null) {
    try {
      await sendOrderStatusEmail({
        email: customerEmail,
        fullName: customerName,
        orderNumber,
        previousStatus: "Awaiting Payment",
        newStatus: "Confirmed",
      });

      await updateNotificationEmailStatus(notificationId, "Sent");
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Unknown email delivery error.";

      console.error(
        `Payment confirmation email failed for order ${orderNumber}:`,
        error
      );

      try {
        await updateNotificationEmailStatus(
          notificationId,
          "Failed",
          errorMessage
        );
      } catch (trackingError) {
        console.error(
          `Failed to update email tracking for notification ${notificationId}:`,
          trackingError
        );
      }
    }
  }

  return verificationResult;
}
