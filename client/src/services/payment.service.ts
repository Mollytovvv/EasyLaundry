
import api from "./api";

export interface ReceiptSubmissionResponse {
  success: boolean;
  message: string;
  data: {
    receipt: {
      receiptId: number;
      paymentId: number;
      paymentStatus: string;
      fileName: string;
      fileSize: number;
      uploadedAt: string;
    };
  };
}

export interface CustomerPaymentDetails {
  orderId: number;
  paymentId: number;
  orderNumber: string;
  orderStatus: string;
  paymentMethod: string;
  amount: number;
  paymentStatus: string;
  submittedAt: string | null;
  receipt: {
    fileName: string;
    mimeType: string;
    fileSize: number;
    uploadedAt: string;
  } | null;
}

export interface CustomerPaymentResponse {
  success: boolean;
  message: string;
  data: {
    payment: CustomerPaymentDetails;
  };
}

export async function submitPaymentReceipt(
  orderId: number,
  receiptFile: File
): Promise<ReceiptSubmissionResponse> {
  if (!Number.isInteger(orderId) || orderId <= 0) {
    throw new Error("Invalid order ID.");
  }

  if (!receiptFile) {
    throw new Error("Please select a receipt image.");
  }

  const formData = new FormData();
  formData.append("receipt", receiptFile);

  const response = await api.post<ReceiptSubmissionResponse>(
    `/payments/orders/${orderId}/receipt`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
}

export async function getCustomerPaymentDetails(
  orderId: number
): Promise<CustomerPaymentResponse> {
  if (!Number.isInteger(orderId) || orderId <= 0) {
    throw new Error("Invalid order ID.");
  }

  const response = await api.get<CustomerPaymentResponse>(
    `/customer/orders/${orderId}/payment`
  );

  return response.data;
}
