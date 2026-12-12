import { getDatabase } from "../config/postgres.js";
import type { ValidatedReceipt } from "../utils/receipt-validation.js";
import {
  storeReceipt,
  deleteStoredReceipt,
  type StoredReceipt,
} from "../utils/receipt-storage.js";

export class ReceiptSubmissionError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "ReceiptSubmissionError";
    this.statusCode = statusCode;
  }
}

export interface SubmitReceiptResult {
  receiptId: number;
  paymentId: number;
  paymentStatus: string;
  fileName: string;
  fileSize: number;
  uploadedAt: Date;
}

interface PaymentRow {
  paymentId: number;
  paymentStatus: string;
  orderStatus: string;
}

interface InsertedReceiptRow {
  receiptId: number;
  uploadedAt: Date;
}

export async function submitCustomerReceipt(
  customerId: number,
  orderId: number,
  fileBuffer: Buffer,
  validatedReceipt: ValidatedReceipt
): Promise<SubmitReceiptResult> {
  if (
    !Number.isInteger(customerId) ||
    customerId <= 0 ||
    !Number.isInteger(orderId) ||
    orderId <= 0
  ) {
    throw new ReceiptSubmissionError("Invalid customer or order.");
  }

  const pool = getDatabase();
  const client = await pool.connect();

  let transactionStarted = false;
  let storedReceipt: StoredReceipt | null = null;

  try {
    await client.query("BEGIN ISOLATION LEVEL SERIALIZABLE");
    transactionStarted = true;

    const paymentResult = await client.query<PaymentRow>(
      `
        SELECT
          p."PaymentId" AS "paymentId",
          p."PaymentStatus" AS "paymentStatus",
          o."OrderStatus" AS "orderStatus"
        FROM public."Payments" p
        INNER JOIN public."Orders" o
          ON o."OrderId" = p."OrderId"
        WHERE
          o."OrderId" = $1
          AND o."CustomerId" = $2
        ORDER BY p."CreatedAt" DESC
        LIMIT 1
        FOR UPDATE OF p, o;
      `,
      [orderId, customerId]
    );

    const payment = paymentResult.rows[0];

    if (!payment) {
      throw new ReceiptSubmissionError(
        "Order or payment not found.",
        404
      );
    }

    if (payment.orderStatus === "Cancelled") {
      throw new ReceiptSubmissionError(
        "A receipt cannot be submitted for a cancelled order."
      );
    }

    if (payment.paymentStatus === "For Verification") {
      throw new ReceiptSubmissionError(
        "Your payment receipt is already awaiting verification."
      );
    }

    if (payment.paymentStatus === "Verified") {
      throw new ReceiptSubmissionError(
        "This payment has already been verified."
      );
    }

    if (payment.paymentStatus === "Refunded") {
      throw new ReceiptSubmissionError(
        "A receipt cannot be submitted for a refunded payment."
      );
    }

    if (
      payment.paymentStatus !== "Unpaid" &&
      payment.paymentStatus !== "Rejected"
    ) {
      throw new ReceiptSubmissionError(
        "This payment is not eligible for receipt submission."
      );
    }

    storedReceipt = await storeReceipt(
      fileBuffer,
      validatedReceipt
    );

    await client.query(
      `
        UPDATE public."PaymentReceipts"
        SET "IsLatest" = FALSE
        WHERE
          "PaymentId" = $1
          AND "IsLatest" = TRUE;
      `,
      [payment.paymentId]
    );

    const insertResult = await client.query<InsertedReceiptRow>(
      `
        INSERT INTO public."PaymentReceipts" (
          "PaymentId",
          "FileName",
          "StoragePath",
          "MimeType",
          "FileSize",
          "IsLatest"
        )
        VALUES ($1, $2, $3, $4, $5, TRUE)
        RETURNING
          "ReceiptId" AS "receiptId",
          "UploadedAt" AS "uploadedAt";
      `,
      [
        payment.paymentId,
        storedReceipt.fileName,
        storedReceipt.storagePath,
        storedReceipt.mimeType,
        storedReceipt.fileSize,
      ]
    );

    const insertedReceipt = insertResult.rows[0];

    if (!insertedReceipt) {
      throw new Error("Failed to create the receipt record.");
    }

    await client.query(
      `
        UPDATE public."Payments"
        SET
          "PaymentStatus" = 'For Verification',
          "SubmittedAt" = (CURRENT_TIMESTAMP AT TIME ZONE 'UTC'),
          "UpdatedAt" = (CURRENT_TIMESTAMP AT TIME ZONE 'UTC')
        WHERE "PaymentId" = $1;
      `,
      [payment.paymentId]
    );

    await client.query("COMMIT");
    transactionStarted = false;

    return {
      receiptId: Number(insertedReceipt.receiptId),
      paymentId: Number(payment.paymentId),
      paymentStatus: "For Verification",
      fileName: storedReceipt.fileName,
      fileSize: storedReceipt.fileSize,
      uploadedAt: insertedReceipt.uploadedAt,
    };
  } catch (error) {
    if (transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error(
          "Receipt transaction rollback failed:",
          rollbackError
        );
      }
    }

    if (storedReceipt) {
      try {
        await deleteStoredReceipt(storedReceipt.storagePath);
      } catch (cleanupError) {
        console.error(
          "Failed to clean up receipt file:",
          cleanupError
        );
      }
    }

    throw error;
  } finally {
    client.release();
  }
}