
import api from "./api";

export interface AdminDashboardStatistics {
  totalCustomers: number;
  totalOrders: number;
  verifiedRevenue: number;
  pendingPayments: number;
  customerChange: number;
  orderChange: number;
  revenueChange: number;
}

export interface AdminDashboardRecentOrder {
  orderId: number;
  orderNumber: string;
  customerName: string;
  serviceName: string;
  createdAt: string;
  totalAmount: number;
  paymentStatus: string;
  orderStatus: string;
}

export interface AdminDashboardOrderStatus {
  label: string;
  count: number;
  percentage: number;
}

export interface AdminDashboardServicePerformance {
  name: string;
  orders: number;
  percentage: number;
}

export interface AdminDashboardSchedule {
  scheduleId: number;
  timeSlot: string;
  customerName: string;
  scheduleType: string;
  address: string;
  scheduleStatus: string;
}

export interface AdminDashboardData {
  statistics: AdminDashboardStatistics;
  recentOrders: AdminDashboardRecentOrder[];
  orderStatuses: AdminDashboardOrderStatus[];
  servicePerformance: AdminDashboardServicePerformance[];
  upcomingSchedules: AdminDashboardSchedule[];
}

export interface AdminDashboardResponse {
  success: boolean;
  message: string;
  data: AdminDashboardData;
}

export async function getAdminDashboard(): Promise<AdminDashboardData> {
  const response = await api.get<AdminDashboardResponse>(
    "/admin/dashboard"
  );

  if (!response.data.success || !response.data.data) {
    throw new Error(
      response.data.message || "Unable to retrieve dashboard data."
    );
  }

  return response.data.data;
}
