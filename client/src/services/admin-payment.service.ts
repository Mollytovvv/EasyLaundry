
import api from "./api";

export interface PendingPayment {
  orderId: number;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  amount: number;
  paymentStatus: string;
  submittedAt: string | null;
  receiptFileName: string | null;
  receiptMimeType: string | null;
  receiptFileSize: number | null;
}

export interface PendingPaymentsResponse {
  success: boolean;
  message: string;
  data: {
    payments: PendingPayment[];
    count: number;
  };
}

export interface PaymentVerification {
  verificationId: number;
  paymentId: number;
  orderId: number;
  decision: "Approved" | "Rejected";
  paymentStatus: "Verified" | "Rejected";
  verifiedAt: string;
}

export interface PaymentVerificationResponse {
  success: boolean;
  message: string;
  data: {
    verification: PaymentVerification;
  };
}

export async function getPendingPayments(): Promise<PendingPaymentsResponse> {
  const response = await api.get<PendingPaymentsResponse>(
    "/admin/payments/pending"
  );

  return response.data;
}

export async function getPaymentReceipt(
  orderId: number
): Promise<Blob> {
  if (!Number.isInteger(orderId) || orderId <= 0) {
    throw new Error("Invalid order ID.");
  }

  const response = await api.get<Blob>(
    `/admin/payments/orders/${orderId}/receipt`,
    {
      responseType: "blob",
    }
  );

  return response.data;
}

export async function verifyPayment(
  orderId: number,
  decision: "Approved" | "Rejected",
  rejectionReason?: string
): Promise<PaymentVerificationResponse> {
  if (!Number.isInteger(orderId) || orderId <= 0) {
    throw new Error("Invalid order ID.");
  }

  if (decision !== "Approved" && decision !== "Rejected") {
    throw new Error("Invalid payment decision.");
  }

  const trimmedReason = rejectionReason?.trim();

  if (decision === "Rejected" && !trimmedReason) {
    throw new Error("A rejection reason is required.");
  }

  const response = await api.post<PaymentVerificationResponse>(
    `/admin/payments/orders/${orderId}/verify`,
    {
      decision,
      ...(decision === "Rejected"
        ? { rejectionReason: trimmedReason }
        : {}),
    }
  );

  return response.data;
}
