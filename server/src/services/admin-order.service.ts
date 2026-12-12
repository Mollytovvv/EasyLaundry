
import type { PoolClient } from "pg";
import { getDatabase } from "../config/postgres.js";
import {
  createNotification,
  updateNotificationEmailStatus,
} from "./notification.service.js";
import { sendOrderStatusEmail } from "./email.service.js";
import { emitNotificationToUser } from "../sockets/notification.socket.js";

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
  pickupDate: Date | null;
  pickupTimeSlot: string | null;
  deliveryDate: Date | null;
  pickupAddress: string;
  createdAt: Date;
}

export interface UpdateAdminOrderStatusInput {
  orderId: number;
  adminId: number;
  status: AdminOrderStatus;
}

export class AdminOrderError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "AdminOrderError";
    this.statusCode = statusCode;
  }
}

const allowedStatuses: AdminOrderStatus[] = [
  "Awaiting Payment",
  "Confirmed",
  "Processing",
  "Ready for Pickup",
  "Ready for Delivery",
  "Completed",
  "Cancelled",
];

const fulfillmentStatuses: AdminOrderStatus[] = [
  "Confirmed",
  "Processing",
  "Ready for Pickup",
  "Ready for Delivery",
  "Completed",
];

export async function getAdminOrders(): Promise<AdminOrder[]> {
  const pool = getDatabase();

  const result = await pool.query(`
    SELECT
      o."OrderId" AS "orderId",
      o."OrderNumber" AS "orderNumber",
      u."FullName" AS "customerName",
      u."Email" AS "customerEmail",
      u."Phone" AS "customerPhone",
      COALESCE(service_data."serviceName", 'No service') AS "serviceName",
      COALESCE(item_data."totalQuantity", 0) AS "weight",
      o."TotalAmount" AS "totalAmount",
      payment_data."paymentMethod" AS "paymentMethod",
      COALESCE(payment_data."paymentStatus", 'Unpaid') AS "paymentStatus",
      o."OrderStatus" AS "orderStatus",
      o."PickupDate" AS "pickupDate",
      o."PickupTimeSlot" AS "pickupTimeSlot",
      delivery_data."deliveryDate" AS "deliveryDate",
      o."PickupAddress" AS "pickupAddress",
      o."CreatedAt" AS "createdAt"
    FROM public."Orders" o
    INNER JOIN public."Users" u
      ON u."UserId" = o."CustomerId"

    LEFT JOIN LATERAL (
      SELECT
        STRING_AGG(service_names."ServiceName", ', ') AS "serviceName"
      FROM (
        SELECT DISTINCT oi."ServiceName"
        FROM public."OrderItems" oi
        WHERE oi."OrderId" = o."OrderId"
      ) service_names
    ) service_data ON TRUE

    LEFT JOIN LATERAL (
      SELECT
        SUM(oi."Quantity") AS "totalQuantity"
      FROM public."OrderItems" oi
      WHERE oi."OrderId" = o."OrderId"
    ) item_data ON TRUE

    LEFT JOIN LATERAL (
      SELECT
        p."PaymentMethod" AS "paymentMethod",
        p."PaymentStatus" AS "paymentStatus"
      FROM public."Payments" p
      WHERE p."OrderId" = o."OrderId"
      ORDER BY p."CreatedAt" DESC
      LIMIT 1
    ) payment_data ON TRUE

    LEFT JOIN LATERAL (
      SELECT
        s."ScheduleDate" AS "deliveryDate"
      FROM public."Schedules" s
      WHERE s."OrderId" = o."OrderId"
        AND s."ScheduleType" = 'Delivery'
        AND s."ScheduleStatus" <> 'Cancelled'
      ORDER BY s."ScheduleDate" DESC, s."ScheduleId" DESC
      LIMIT 1
    ) delivery_data ON TRUE

    ORDER BY o."CreatedAt" DESC, o."OrderId" DESC;
  `);

  return result.rows.map((row) => ({
    orderId: Number(row.orderId),
    orderNumber: row.orderNumber,
    customerName: row.customerName,
    customerEmail: row.customerEmail,
    customerPhone: row.customerPhone ?? null,
    serviceName: row.serviceName,
    weight: Number(row.weight),
    totalAmount: Number(row.totalAmount),
    paymentMethod: row.paymentMethod ?? null,
    paymentStatus: row.paymentStatus,
    orderStatus: row.orderStatus,
    pickupDate: row.pickupDate ?? null,
    pickupTimeSlot: row.pickupTimeSlot ?? null,
    deliveryDate: row.deliveryDate ?? null,
    pickupAddress: row.pickupAddress,
    createdAt: row.createdAt,
  }));
}

export async function updateAdminOrderStatus(
  input: UpdateAdminOrderStatusInput
): Promise<{
  orderId: number;
  previousStatus: AdminOrderStatus;
  newStatus: AdminOrderStatus;
}> {
  const { orderId, adminId, status } = input;

  if (!Number.isInteger(orderId) || orderId <= 0) {
    throw new AdminOrderError("Invalid order ID.");
  }

  if (!Number.isInteger(adminId) || adminId <= 0) {
    throw new AdminOrderError("Invalid administrator ID.");
  }

  if (!allowedStatuses.includes(status)) {
    throw new AdminOrderError("Invalid order status.");
  }

  const pool = getDatabase();
  const client: PoolClient = await pool.connect();

  let notificationId: number | null = null;
  let customerId = 0;
  let customerEmail = "";
  let customerName = "";
  let orderNumber = "";
  let previousStatus: AdminOrderStatus;

  try {
    await client.query("BEGIN ISOLATION LEVEL SERIALIZABLE");

    const orderResult = await client.query(
      `
        SELECT
          o."OrderId",
          o."OrderNumber",
          o."OrderStatus",
          o."CustomerId",
          u."FullName" AS "CustomerName",
          u."Email" AS "CustomerEmail"
        FROM public."Orders" o
        INNER JOIN public."Users" u
          ON u."UserId" = o."CustomerId"
        WHERE o."OrderId" = $1
        FOR UPDATE OF o;
      `,
      [orderId]
    );

    if (orderResult.rows.length === 0) {
      throw new AdminOrderError("Order not found.", 404);
    }

    const order = orderResult.rows[0];

    previousStatus = order.OrderStatus as AdminOrderStatus;
    customerId = Number(order.CustomerId);
    customerName = order.CustomerName;
    customerEmail = order.CustomerEmail;
    orderNumber = order.OrderNumber;

    if (!allowedStatuses.includes(previousStatus)) {
      throw new AdminOrderError(
        "The current order status is not recognized."
      );
    }

    if (previousStatus === status) {
      await client.query("COMMIT");

      return {
        orderId,
        previousStatus,
        newStatus: status,
      };
    }

    if (status === "Awaiting Payment") {
      throw new AdminOrderError(
        "An order cannot be reverted to Awaiting Payment."
      );
    }

    // Payment must be verified before fulfillment can begin.
    if (fulfillmentStatuses.includes(status)) {
      const paymentResult = await client.query(
        `
          SELECT "PaymentStatus"
          FROM public."Payments"
          WHERE "OrderId" = $1
          ORDER BY "CreatedAt" DESC
          LIMIT 1
          FOR UPDATE;
        `,
        [orderId]
      );

      const paymentStatus = paymentResult.rows[0]?.PaymentStatus;

      if (paymentStatus !== "Verified") {
        throw new AdminOrderError(
          "This order cannot proceed with fulfillment until its payment is verified."
        );
      }
    }

    await client.query(
      `
        UPDATE public."Orders"
        SET
          "OrderStatus" = $1,
          "UpdatedAt" = (CURRENT_TIMESTAMP AT TIME ZONE 'UTC')
        WHERE "OrderId" = $2;
      `,
      [status, orderId]
    );

    await client.query(
      `
        INSERT INTO public."OrderStatusHistory" (
          "OrderId",
          "ChangedBy",
          "PreviousStatus",
          "NewStatus",
          "Notes",
          "ChangedAt"
        )
        VALUES (
          $1,
          $2,
          $3,
          $4,
          $5,
          (CURRENT_TIMESTAMP AT TIME ZONE 'UTC')
        );
      `,
      [
        orderId,
        adminId,
        previousStatus,
        status,
        "Order status updated by administrator.",
      ]
    );

    notificationId = await createNotification(client, {
      userId: customerId,
      orderId,
      title: "Order status updated",
      message: `Your order ${orderNumber} has been updated from ${previousStatus} to ${status}.`,
      notificationType: "OrderStatus",
    });

    // Commit the order update and notification together.
    await client.query("COMMIT");
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch {
      // Transaction may already have been rolled back.
    }

    throw error;
  } finally {
    client.release();
  }

  // Deliver the real-time notification after a successful commit.
  if (notificationId !== null) {
    try {
      emitNotificationToUser(customerId, {
        notificationId,
      });
    } catch (error) {
      console.error(
        `[Socket.IO] Failed to notify customer ${customerId}:`,
        error
      );
    }
  }

  // Email is sent only after the order update and notification commit.
  if (notificationId !== null) {
    try {
      await sendOrderStatusEmail({
        email: customerEmail,
        fullName: customerName,
        orderNumber,
        previousStatus,
        newStatus: status,
      });

      await updateNotificationEmailStatus(notificationId, "Sent");
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Unknown email delivery error.";

      console.error(
        `Order status email failed for order ${orderNumber}:`,
        error
      );

      try {
        await updateNotificationEmailStatus(
          notificationId,
          "Failed",
          errorMessage
        );
      } catch (trackingError) {
        console.error(
          `Failed to update email tracking for notification ${notificationId}:`,
          trackingError
        );
      }
    }
  }

  return {
    orderId,
    previousStatus,
    newStatus: status,
  };
}
