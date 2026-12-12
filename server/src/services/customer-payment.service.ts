import { getDatabase } from "../config/postgres.js";

export interface CustomerPaymentDetails {
  orderId: number;
  paymentId: number;
  orderNumber: string;
  orderStatus: string;
  paymentMethod: string;
  amount: number;
  paymentStatus: string;
  submittedAt: Date | null;
  receipt: {
    fileName: string;
    mimeType: string;
    fileSize: number;
    uploadedAt: Date;
  } | null;
}

export class CustomerPaymentError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "CustomerPaymentError";
    this.statusCode = statusCode;
  }
}

interface CustomerPaymentRow {
  orderId: number;
  paymentId: number;
  orderNumber: string;
  orderStatus: string;
  paymentMethod: string;
  amount: number | string;
  paymentStatus: string;
  submittedAt: Date | null;
  receiptFileName: string | null;
  receiptMimeType: string | null;
  receiptFileSize: number | string | null;
  receiptUploadedAt: Date | null;
}

export async function getCustomerPaymentDetails(
  customerId: number,
  orderId: number
): Promise<CustomerPaymentDetails> {
  if (
    !Number.isInteger(customerId) ||
    customerId <= 0 ||
    !Number.isInteger(orderId) ||
    orderId <= 0
  ) {
    throw new CustomerPaymentError(
      "Invalid customer or order ID."
    );
  }

  const pool = getDatabase();

  const result = await pool.query<CustomerPaymentRow>(
    `
      SELECT
        o."OrderId" AS "orderId",
        p."PaymentId" AS "paymentId",
        o."OrderNumber" AS "orderNumber",
        o."OrderStatus" AS "orderStatus",
        p."PaymentMethod" AS "paymentMethod",
        p."Amount" AS "amount",
        p."PaymentStatus" AS "paymentStatus",
        p."SubmittedAt" AS "submittedAt",
        receipt."FileName" AS "receiptFileName",
        receipt."MimeType" AS "receiptMimeType",
        receipt."FileSize" AS "receiptFileSize",
        receipt."UploadedAt" AS "receiptUploadedAt"
      FROM public."Orders" o
      INNER JOIN public."Payments" p
        ON p."OrderId" = o."OrderId"
      LEFT JOIN LATERAL (
        SELECT
          pr."FileName",
          pr."MimeType",
          pr."FileSize",
          pr."UploadedAt"
        FROM public."PaymentReceipts" pr
        WHERE
          pr."PaymentId" = p."PaymentId"
          AND pr."IsLatest" = TRUE
        ORDER BY pr."UploadedAt" DESC
        LIMIT 1
      ) receipt ON TRUE
      WHERE
        o."OrderId" = $1
        AND o."CustomerId" = $2
      ORDER BY p."CreatedAt" DESC
      LIMIT 1;
    `,
    [orderId, customerId]
  );

  const row = result.rows[0];

  if (!row) {
    throw new CustomerPaymentError(
      "Order or payment not found.",
      404
    );
  }

  return {
    orderId: Number(row.orderId),
    paymentId: Number(row.paymentId),
    orderNumber: row.orderNumber,
    orderStatus: row.orderStatus,
    paymentMethod: row.paymentMethod,
    amount: Number(row.amount),
    paymentStatus: row.paymentStatus,
    submittedAt: row.submittedAt,
    receipt:
      row.receiptFileName &&
      row.receiptMimeType &&
      row.receiptFileSize !== null &&
      row.receiptUploadedAt
        ? {
            fileName: row.receiptFileName,
            mimeType: row.receiptMimeType,
            fileSize: Number(row.receiptFileSize),
            uploadedAt: row.receiptUploadedAt,
          }
        : null,
  };
}