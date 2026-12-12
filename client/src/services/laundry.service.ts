
import api from "./api";

// --------------------------------------------------
// Types
// --------------------------------------------------

export interface CustomerDashboardStats {
  totalOrders: number;
  activeOrders: number;
  completedOrders: number;
  upcomingPickups: number;
}

export interface CustomerDashboardOrder {
  orderId: number;
  orderNumber: string;
  serviceName: string;
  orderStatus: string;
  totalAmount: number;
  createdAt: string;
}

export interface CustomerDashboardPickup {
  scheduleId: number;
  orderId: number;
  orderNumber: string;
  scheduleDate: string;
  timeSlot: string;
  scheduleStatus: string;
  address: string;
}

export interface CustomerDashboard {
  customer: {
    userId: number;
    fullName: string;
    email: string;
  };
  stats: CustomerDashboardStats;
  activeOrder: CustomerDashboardOrder | null;
  recentOrders: CustomerDashboardOrder[];
  upcomingPickup: CustomerDashboardPickup | null;
}

interface CustomerDashboardResponse {
  success: boolean;
  message: string;
  data: CustomerDashboard;
}

// --------------------------------------------------
// Get Customer Dashboard
// --------------------------------------------------

export async function getCustomerDashboard(): Promise<CustomerDashboard> {
  const response = await api.get<CustomerDashboardResponse>(
    "/customer/dashboard"
  );

  return response.data.data;
}
