
import api from "./api";

export interface NotificationRecord {
  NotificationId: number;
  UserId: number;
  OrderId: number | null;
  Title: string;
  Message: string;
  NotificationType: string;
  IsRead: boolean;
  EmailStatus: "Pending" | "Sent" | "Failed";
  EmailSentAt: string | null;
  EmailError: string | null;
  CreatedAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface NotificationsResponse {
  notifications: NotificationRecord[];
}

export interface UnreadCountResponse {
  unreadCount: number;
}

export interface MarkAllReadResponse {
  updatedCount: number;
}

export async function getNotifications(): Promise<NotificationRecord[]> {
  const response = await api.get<ApiResponse<NotificationsResponse>>(
    "/notifications"
  );

  return response.data.data.notifications;
}

export async function getUnreadNotificationCount(): Promise<number> {
  const response = await api.get<ApiResponse<UnreadCountResponse>>(
    "/notifications/unread-count"
  );

  return response.data.data.unreadCount;
}

export async function markNotificationAsRead(
  notificationId: number
): Promise<void> {
  await api.patch(`/notifications/${notificationId}/read`);
}

export async function markAllNotificationsAsRead(): Promise<number> {
  const response = await api.patch<ApiResponse<MarkAllReadResponse>>(
    "/notifications/read-all"
  );

  return response.data.data.updatedCount;
}
