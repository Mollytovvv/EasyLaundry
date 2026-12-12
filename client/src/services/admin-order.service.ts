
import api from "./api";

export type AdminOrderStatus =
  | "Awaiting Payment"
  | "Confirmed"
  | "Processing"
  | "Ready for Pickup"
  | "Ready for Delivery"
  | "Completed"
  | "Cancelled";

export interface AdminOrder {
  orderId: number;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string | null;
  serviceName: string;
  weight: number;
  totalAmount: number;
  paymentMethod: string | null;
  paymentStatus: string;
  orderStatus: AdminOrderStatus;
  pickupDate: string | null;
  pickupTimeSlot: string | null;
  deliveryDate: string | null;
  pickupAddress: string;
  createdAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

interface AdminOrdersResponse {
  orders: AdminOrder[];
  count: number;
}

interface UpdateOrderResponse {
  order: {
    orderId: number;
    previousStatus: AdminOrderStatus;
    newStatus: AdminOrderStatus;
  };
}

export async function getAdminOrders(): Promise<AdminOrder[]> {
  const response = await api.get<ApiResponse<AdminOrdersResponse>>(
    "/admin/orders"
  );

  return response.data.data.orders;
}

export async function updateAdminOrderStatus(
  orderId: number,
  status: AdminOrderStatus
): Promise<UpdateOrderResponse["order"]> {
  const response = await api.patch<ApiResponse<UpdateOrderResponse>>(
    `/admin/orders/${orderId}/status`,
    { status }
  );

  return response.data.data.order;
}
