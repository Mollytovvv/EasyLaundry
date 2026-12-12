
import api from "./api";

export type ScheduleType = "Pickup" | "Delivery";

export type ScheduleStatus =
  | "Confirmed"
  | "Processing"
  | "Ready for Delivery"
  | "Completed"
  | "Cancelled";

export interface AdminSchedule {
  scheduleId: number;
  scheduleCode: string;
  orderId: number;
  orderNumber: string;
  customerName: string;
  type: ScheduleType;
  date: string;
  time: string;
  address: string;
  status: ScheduleStatus;
  createdAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export async function getAdminSchedules(): Promise<AdminSchedule[]> {
  const response = await api.get<ApiResponse<{
    schedules: AdminSchedule[];
    count: number;
  }>>("/admin/schedules");

  return response.data.data.schedules;
}
