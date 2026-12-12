
import type { PoolClient } from "pg";
import { getDatabase } from "../config/postgres.js";

export interface CreateNotificationInput {
  userId: number;
  orderId?: number | null;
  title: string;
  message: string;
  notificationType: string;
}

export interface NotificationRecord {
  NotificationId: number;
  UserId: number;
  OrderId: number | null;
  Title: string;
  Message: string;
  NotificationType: string;
  IsRead: boolean;
  EmailStatus: "Pending" | "Sent" | "Failed";
  EmailSentAt: Date | null;
  EmailError: string | null;
  CreatedAt: Date;
}

export interface CreateAdminNotificationInput {
  orderId?: number | null;
  title: string;
  message: string;
  notificationType: string;
}

export interface CreatedAdminNotification {
  userId: number;
  notificationId: number;
}

/**
 * Creates a notification inside an existing PostgreSQL transaction.
 * The caller is responsible for committing or rolling back the transaction.
 */
export async function createNotification(
  transaction: PoolClient,
  input: CreateNotificationInput
): Promise<number> {
  const result = await transaction.query<{ NotificationId: number }>(
    `
      INSERT INTO public."Notifications" (
        "UserId",
        "OrderId",
        "Title",
        "Message",
        "NotificationType"
      )
      VALUES ($1, $2, $3, $4, $5)
      RETURNING "NotificationId";
    `,
    [
      input.userId,
      input.orderId ?? null,
      input.title,
      input.message,
      input.notificationType,
    ]
  );

  return Number(result.rows[0].NotificationId);
}

/**
 * Creates a notification for every active, verified administrator.
 * Returns the recipient and notification ID for post-commit delivery.
 */
export async function createAdminNotifications(
  transaction: PoolClient,
  input: CreateAdminNotificationInput
): Promise<CreatedAdminNotification[]> {
  const result = await transaction.query<{
    UserId: number;
    NotificationId: number;
  }>(
    `
      INSERT INTO public."Notifications" (
        "UserId",
        "OrderId",
        "Title",
        "Message",
        "NotificationType"
      )
      SELECT
        "UserId",
        $1,
        $2,
        $3,
        $4
      FROM public."Users"
      WHERE "UserRole" = 'Admin'
        AND "AccountStatus" = 'Active'
        AND "IsEmailVerified" = TRUE
      RETURNING "UserId", "NotificationId";
    `,
    [
      input.orderId ?? null,
      input.title,
      input.message,
      input.notificationType,
    ]
  );

  return result.rows.map((row) => ({
    userId: Number(row.UserId),
    notificationId: Number(row.NotificationId),
  }));
}

/**
 * Retrieves the latest notifications belonging to one user.
 */
export async function getUserNotifications(
  userId: number,
  limit = 20
): Promise<NotificationRecord[]> {
  const pool = getDatabase();
  const safeLimit = Math.min(Math.max(Math.trunc(limit), 1), 50);

  const result = await pool.query<NotificationRecord>(
    `
      SELECT
        "NotificationId",
        "UserId",
        "OrderId",
        "Title",
        "Message",
        "NotificationType",
        "IsRead",
        "EmailStatus",
        "EmailSentAt",
        "EmailError",
        "CreatedAt"
      FROM public."Notifications"
      WHERE "UserId" = $1
      ORDER BY "CreatedAt" DESC, "NotificationId" DESC
      LIMIT $2;
    `,
    [userId, safeLimit]
  );

  return result.rows;
}

/**
 * Returns the unread notification count for one user.
 */
export async function getUnreadNotificationCount(
  userId: number
): Promise<number> {
  const pool = getDatabase();

  const result = await pool.query<{ UnreadCount: string }>(
    `
      SELECT COUNT(*) AS "UnreadCount"
      FROM public."Notifications"
      WHERE "UserId" = $1
        AND "IsRead" = FALSE;
    `,
    [userId]
  );

  return Number(result.rows[0].UnreadCount);
}

/**
 * Marks one notification as read, scoped to its owner.
 */
export async function markNotificationAsRead(
  userId: number,
  notificationId: number
): Promise<boolean> {
  const pool = getDatabase();

  const result = await pool.query(
    `
      UPDATE public."Notifications"
      SET "IsRead" = TRUE
      WHERE "NotificationId" = $1
        AND "UserId" = $2
        AND "IsRead" = FALSE;
    `,
    [notificationId, userId]
  );

  return (result.rowCount ?? 0) > 0;
}

/**
 * Marks all notifications belonging to one user as read.
 */
export async function markAllNotificationsAsRead(
  userId: number
): Promise<number> {
  const pool = getDatabase();

  const result = await pool.query(
    `
      UPDATE public."Notifications"
      SET "IsRead" = TRUE
      WHERE "UserId" = $1
        AND "IsRead" = FALSE;
    `,
    [userId]
  );

  return result.rowCount ?? 0;
}

/**
 * Updates the email delivery status of a notification.
 */
export async function updateNotificationEmailStatus(
  notificationId: number,
  status: "Sent" | "Failed",
  errorMessage?: string
): Promise<void> {
  const pool = getDatabase();

  await pool.query(
    `
      UPDATE public."Notifications"
      SET
        "EmailStatus" = $2::varchar,
        "EmailSentAt" = CASE
          WHEN $2::varchar = 'Sent' THEN CURRENT_TIMESTAMP
          ELSE NULL
        END,
        "EmailError" = $3
      WHERE "NotificationId" = $1;
    `,
    [
      notificationId,
      status,
      errorMessage?.slice(0, 1000) ?? null,
    ]
  );
}
