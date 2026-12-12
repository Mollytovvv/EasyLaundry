
import api from "./api";

// --------------------------------------------------
// Types
// --------------------------------------------------

export interface CustomerOrder {
  orderId: number;
  orderNumber: string;
  orderStatus: string;
  subtotal: number;
  totalAmount: number;
  createdAt: string;
  pickupDate: string;
  pickupTimeSlot: string;
  serviceName: string;
  itemCount: number;
  paymentStatus: string | null;
}

export interface CustomerOrderItem {
  orderItemId: number;
  serviceId: number;
  serviceName: string;
  unitPrice: number;
  unit: string;
  quantity: number;
  lineTotal: number;
}

export interface CustomerOrderPayment {
  paymentId: number;
  paymentMethod: string;
  amount: number;
  paymentStatus: string;
  submittedAt: string | null;
}

export interface CustomerOrderPickupSchedule {
  scheduleId: number;
  scheduleDate: string;
  timeSlot: string;
  address: string;
  scheduleStatus: string;
}

export interface CustomerOrderStatusHistory {
  historyId: number;
  previousStatus: string | null;
  newStatus: string;
  notes: string | null;
  changedAt: string;
  changedByName: string | null;
}

export interface CustomerOrderDetails extends CustomerOrder {
  pickupAddress: string;
  specialInstructions: string | null;
  payment: CustomerOrderPayment | null;
  pickupSchedule: CustomerOrderPickupSchedule | null;
  items: CustomerOrderItem[];
  statusHistory: CustomerOrderStatusHistory[];
}

// --------------------------------------------------
// API Response Types
// --------------------------------------------------

interface CustomerOrdersResponse {
  success: boolean;
  message: string;
  data: {
    orders: CustomerOrder[];
  };
}

interface CustomerOrderDetailsResponse {
  success: boolean;
  message: string;
  data: {
    order: CustomerOrderDetails;
  };
}

// --------------------------------------------------
// Get Customer Orders
// GET /api/customer/orders
// --------------------------------------------------

export async function getCustomerOrders(): Promise<CustomerOrder[]> {
  const response = await api.get<CustomerOrdersResponse>(
    "/customer/orders"
  );

  return response.data.data.orders;
}

// --------------------------------------------------
// Get Customer Order Details
// GET /api/customer/orders/:id
// --------------------------------------------------

export async function getCustomerOrderDetails(
  orderId: number
): Promise<CustomerOrderDetails> {
  const response = await api.get<CustomerOrderDetailsResponse>(
    `/customer/orders/${orderId}`
  );

  return response.data.data.order;
}
