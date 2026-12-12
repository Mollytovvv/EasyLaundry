
import { randomUUID } from "node:crypto";
import type { PoolClient } from "pg";

import { getDatabase } from "../config/postgres.js";
import { createAdminNotifications } from "./notification.service.js";
import { sendNewOrderNotification } from "./email.service.js";
import { emitNotificationToUser } from "../sockets/notification.socket.js";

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
  createdAt: Date;
}

export interface CustomerDashboardPickup {
  scheduleId: number;
  orderId: number;
  orderNumber: string;
  scheduleDate: Date;
  timeSlot: string;
  scheduleStatus: string;
  address: string;
}

export interface CustomerDashboardData {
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

export interface CustomerOrderServiceInput {
  serviceId: number;
  quantity: number;
}

export interface CreateCustomerOrderInput {
  selectedServices: CustomerOrderServiceInput[];
  pickupAddress: string;
  pickupDate: string;
  pickupTimeSlot: string;
  specialInstructions?: string;
}

export interface CreatedCustomerOrder {
  orderId: number;
  orderNumber: string;
  orderStatus: string;
  subtotal: number;
  totalAmount: number;
  paymentId: number;
}

export interface CustomerOrderListItem {
  orderId: number;
  orderNumber: string;
  orderStatus: string;
  subtotal: number;
  totalAmount: number;
  createdAt: Date;
  pickupDate: Date;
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

export interface CustomerOrderDetail extends CustomerOrderListItem {
  pickupAddress: string;
  specialInstructions: string | null;
  payment: {
    paymentId: number;
    paymentMethod: string;
    amount: number;
    paymentStatus: string;
    submittedAt: Date | null;
  } | null;
  pickupSchedule: {
    scheduleId: number;
    scheduleDate: Date;
    timeSlot: string;
    address: string;
    scheduleStatus: string;
  } | null;
  items: CustomerOrderItem[];
  statusHistory: {
    historyId: number;
    previousStatus: string | null;
    newStatus: string;
    notes: string | null;
    changedAt: Date;
    changedByName: string | null;
  }[];
}

export class CustomerOrderError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "CustomerOrderError";
    this.statusCode = statusCode;
  }
}

// --------------------------------------------------
// Constants and PostgreSQL result helpers
// --------------------------------------------------

const INITIAL_ORDER_STATUS = "Awaiting Payment";

const VALID_PICKUP_TIME_SLOTS = [
  "8:00 AM – 10:00 AM",
  "10:00 AM – 12:00 PM",
  "1:00 PM – 3:00 PM",
  "3:00 PM – 5:00 PM",
];

function toNumber(value: number | string | null | undefined): number {
  return Number(value ?? 0);
}

function toUtcDate(value: Date | string | null): Date | null {
  if (value === null) {
    return null;
  }

  if (value instanceof Date) {
    return value;
  }

  return new Date(`${value.replace(" ", "T")}Z`);
}

function toDateOnlyUtc(value: Date | string): Date {
  if (value instanceof Date) {
    return value;
  }

  return new Date(`${value}T00:00:00.000Z`);
}

// --------------------------------------------------
// Get Customer Dashboard
// --------------------------------------------------

export async function getCustomerDashboard(
  userId: number,
  fullName: string,
  email: string
): Promise<CustomerDashboardData> {
  const pool = getDatabase();

  const statsResult = await pool.query<{
    TotalOrders: string;
    ActiveOrders: string;
    CompletedOrders: string;
  }>(
    `
      SELECT
        COUNT(*) AS "TotalOrders",
        COUNT(*) FILTER (
          WHERE "OrderStatus" NOT IN ('Completed', 'Cancelled')
        ) AS "ActiveOrders",
        COUNT(*) FILTER (
          WHERE "OrderStatus" = 'Completed'
        ) AS "CompletedOrders"
      FROM public."Orders"
      WHERE "CustomerId" = $1;
    `,
    [userId]
  );

  const pickupResult = await pool.query<{
    scheduleId: number;
    orderId: number;
    orderNumber: string;
    scheduleDate: Date | string;
    timeSlot: string;
    scheduleStatus: string;
    address: string;
  }>(
    `
      SELECT
        s."ScheduleId" AS "scheduleId",
        s."OrderId" AS "orderId",
        o."OrderNumber" AS "orderNumber",
        s."ScheduleDate" AS "scheduleDate",
        s."TimeSlot" AS "timeSlot",
        s."ScheduleStatus" AS "scheduleStatus",
        s."Address" AS "address"
      FROM public."Schedules" s
      INNER JOIN public."Orders" o
        ON o."OrderId" = s."OrderId"
      WHERE
        o."CustomerId" = $1
        AND s."ScheduleType" = 'Pickup'
        AND s."ScheduleStatus" = 'Scheduled'
        AND s."ScheduleDate" >= (
          CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Manila'
        )::date
        AND o."OrderStatus" <> 'Cancelled'
      ORDER BY
        s."ScheduleDate" ASC,
        s."ScheduleId" ASC
      LIMIT 1;
    `,
    [userId]
  );

  const activeOrderResult = await pool.query<{
    orderId: number;
    orderNumber: string;
    serviceName: string;
    orderStatus: string;
    totalAmount: number | string;
    createdAt: Date | string;
  }>(
    `
      SELECT
        o."OrderId" AS "orderId",
        o."OrderNumber" AS "orderNumber",
        COALESCE(
          (
            SELECT STRING_AGG(oi."ServiceName", ', ')
            FROM public."OrderItems" oi
            WHERE oi."OrderId" = o."OrderId"
          ),
          'Laundry Service'
        ) AS "serviceName",
        o."OrderStatus" AS "orderStatus",
        o."TotalAmount" AS "totalAmount",
        o."CreatedAt" AS "createdAt"
      FROM public."Orders" o
      WHERE
        o."CustomerId" = $1
        AND o."OrderStatus" NOT IN ('Completed', 'Cancelled')
      ORDER BY
        o."CreatedAt" DESC,
        o."OrderId" DESC
      LIMIT 1;
    `,
    [userId]
  );

  const recentOrdersResult = await pool.query<{
    orderId: number;
    orderNumber: string;
    serviceName: string;
    orderStatus: string;
    totalAmount: number | string;
    createdAt: Date | string;
  }>(
    `
      SELECT
        o."OrderId" AS "orderId",
        o."OrderNumber" AS "orderNumber",
        COALESCE(
          (
            SELECT STRING_AGG(oi."ServiceName", ', ')
            FROM public."OrderItems" oi
            WHERE oi."OrderId" = o."OrderId"
          ),
          'Laundry Service'
        ) AS "serviceName",
        o."OrderStatus" AS "orderStatus",
        o."TotalAmount" AS "totalAmount",
        o."CreatedAt" AS "createdAt"
      FROM public."Orders" o
      WHERE o."CustomerId" = $1
      ORDER BY
        o."CreatedAt" DESC,
        o."OrderId" DESC
      LIMIT 3;
    `,
    [userId]
  );

  const upcomingPickupCountResult = await pool.query<{
    UpcomingPickups: string;
  }>(
    `
      SELECT COUNT(*) AS "UpcomingPickups"
      FROM public."Schedules" s
      INNER JOIN public."Orders" o
        ON o."OrderId" = s."OrderId"
      WHERE
        o."CustomerId" = $1
        AND s."ScheduleType" = 'Pickup'
        AND s."ScheduleStatus" = 'Scheduled'
        AND s."ScheduleDate" >= (
          CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Manila'
        )::date
        AND o."OrderStatus" <> 'Cancelled';
    `,
    [userId]
  );

  const stats = statsResult.rows[0];

  const mapDashboardOrder = (
    order: NonNullable<typeof activeOrderResult.rows[0]>
  ): CustomerDashboardOrder => ({
    ...order,
    orderId: toNumber(order.orderId),
    totalAmount: toNumber(order.totalAmount),
    createdAt: toUtcDate(order.createdAt)!,
  });

  const pickup = pickupResult.rows[0] ?? null;

  return {
    customer: {
      userId,
      fullName,
      email,
    },

    stats: {
      totalOrders: toNumber(stats?.TotalOrders),
      activeOrders: toNumber(stats?.ActiveOrders),
      completedOrders: toNumber(stats?.CompletedOrders),
      upcomingPickups: toNumber(
        upcomingPickupCountResult.rows[0]?.UpcomingPickups
      ),
    },

    activeOrder: activeOrderResult.rows[0]
      ? mapDashboardOrder(activeOrderResult.rows[0])
      : null,

    recentOrders: recentOrdersResult.rows.map(mapDashboardOrder),

    upcomingPickup: pickup
      ? {
          ...pickup,
          scheduleId: toNumber(pickup.scheduleId),
          orderId: toNumber(pickup.orderId),
          scheduleDate: toDateOnlyUtc(pickup.scheduleDate),
        }
      : null,
  };
}

// --------------------------------------------------
// Create Customer Order
// --------------------------------------------------

export async function createCustomerOrder(
  customerId: number,
  input: CreateCustomerOrderInput
): Promise<CreatedCustomerOrder> {
  if (
    !Array.isArray(input.selectedServices) ||
    input.selectedServices.length === 0
  ) {
    throw new CustomerOrderError(
      "Please select at least one laundry service."
    );
  }

  if (input.selectedServices.length > 50) {
    throw new CustomerOrderError("Too many services selected.");
  }

  const serviceIds = input.selectedServices.map(
    (item) => item.serviceId
  );

  if (
    serviceIds.some(
      (id) => !Number.isInteger(id) || id <= 0
    )
  ) {
    throw new CustomerOrderError(
      "One or more selected services are invalid."
    );
  }

  if (new Set(serviceIds).size !== serviceIds.length) {
    throw new CustomerOrderError(
      "Duplicate services are not allowed."
    );
  }

  for (const item of input.selectedServices) {
    if (
      !Number.isFinite(item.quantity) ||
      item.quantity <= 0 ||
      item.quantity > 99999999.99 ||
      Math.round(item.quantity * 100) !== item.quantity * 100
    ) {
      throw new CustomerOrderError(
        "Each service must have a valid quantity with up to two decimal places."
      );
    }
  }

  const pickupAddress = input.pickupAddress?.trim();

  if (!pickupAddress) {
    throw new CustomerOrderError("Pickup address is required.");
  }

  if (pickupAddress.length > 500) {
    throw new CustomerOrderError(
      "Pickup address must not exceed 500 characters."
    );
  }

  const pickupDate = input.pickupDate;

  if (
    typeof pickupDate !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(pickupDate)
  ) {
    throw new CustomerOrderError(
      "Please provide a valid pickup date."
    );
  }

  const parsedPickupDate = new Date(
    `${pickupDate}T00:00:00.000Z`
  );

  if (
    Number.isNaN(parsedPickupDate.getTime()) ||
    parsedPickupDate.toISOString().slice(0, 10) !== pickupDate
  ) {
    throw new CustomerOrderError(
      "Please provide a valid pickup date."
    );
  }

  if (!VALID_PICKUP_TIME_SLOTS.includes(input.pickupTimeSlot)) {
    throw new CustomerOrderError(
      "Please select a valid pickup time slot."
    );
  }

  const specialInstructions =
    input.specialInstructions?.trim() || null;

  if (
    specialInstructions &&
    specialInstructions.length > 1000
  ) {
    throw new CustomerOrderError(
      "Special instructions must not exceed 1000 characters."
    );
  }

  const client = await getDatabase().connect();

  try {
    await client.query("BEGIN");

    const customerResult = await client.query<{
      UserId: number;
      FullName: string;
      Email: string;
    }>(
      `
        SELECT
          "UserId",
          "FullName",
          "Email"
        FROM public."Users"
        WHERE
          "UserId" = $1
          AND "UserRole" = 'Customer'
          AND "AccountStatus" = 'Active'
          AND "IsEmailVerified" = TRUE
        FOR SHARE;
      `,
      [customerId]
    );

    if (customerResult.rows.length === 0) {
      throw new CustomerOrderError(
        "Your customer account could not be verified.",
        403
      );
    }

    const dateCheckResult = await client.query<{
      IsValidDate: boolean;
    }>(
      `
        SELECT
          $1::date >= (
            CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Manila'
          )::date AS "IsValidDate";
      `,
      [pickupDate]
    );

    if (dateCheckResult.rows[0]?.IsValidDate !== true) {
      throw new CustomerOrderError(
        "Pickup date cannot be in the past."
      );
    }

    const servicesResult = await client.query<{
      ServiceId: number;
      ServiceName: string;
      Price: number | string;
      Unit: string;
    }>(
      `
        SELECT
          "ServiceId",
          "ServiceName",
          "Price",
          "Unit"
        FROM public."Services"
        WHERE
          "ServiceId" = ANY($1::integer[])
          AND "IsActive" = TRUE;
      `,
      [serviceIds]
    );

    if (
      servicesResult.rows.length !==
      input.selectedServices.length
    ) {
      throw new CustomerOrderError(
        "One or more selected services are unavailable. Please refresh the services list."
      );
    }

    const serviceMap = new Map<
      number,
      {
        serviceName: string;
        price: number;
        unit: string;
      }
    >();

    for (const service of servicesResult.rows) {
      serviceMap.set(Number(service.ServiceId), {
        serviceName: service.ServiceName,
        price: toNumber(service.Price),
        unit: service.Unit,
      });
    }

    const orderItems = input.selectedServices.map((item) => {
      const service = serviceMap.get(item.serviceId);

      if (!service) {
        throw new CustomerOrderError(
          "A selected service could not be found."
        );
      }

      const lineTotal =
        Math.round(
          service.price * item.quantity * 100
        ) / 100;

      if (
        !Number.isFinite(lineTotal) ||
        lineTotal <= 0 ||
        lineTotal > 99999999.99
      ) {
        throw new CustomerOrderError(
          "One of the service totals is invalid."
        );
      }

      return {
        serviceId: item.serviceId,
        serviceName: service.serviceName,
        unitPrice: service.price,
        unit: service.unit,
        quantity: item.quantity,
        lineTotal,
      };
    });

    const subtotalInCents = orderItems.reduce(
      (total, item) =>
        total + Math.round(item.lineTotal * 100),
      0
    );

    const subtotal = subtotalInCents / 100;

    if (
      !Number.isFinite(subtotal) ||
      subtotal <= 0 ||
      subtotal > 99999999.99
    ) {
      throw new CustomerOrderError(
        "The order total is invalid."
      );
    }

    const temporaryOrderNumber = `TMP-${randomUUID()
      .replace(/-/g, "")
      .slice(0, 26)}`;

    const orderResult = await client.query<{
      OrderId: number;
    }>(
      `
        INSERT INTO public."Orders" (
          "OrderNumber",
          "CustomerId",
          "OrderStatus",
          "PickupAddress",
          "PickupDate",
          "PickupTimeSlot",
          "SpecialInstructions",
          "Subtotal",
          "TotalAmount"
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING "OrderId";
      `,
      [
        temporaryOrderNumber,
        customerId,
        INITIAL_ORDER_STATUS,
        pickupAddress,
        pickupDate,
        input.pickupTimeSlot,
        specialInstructions,
        subtotal,
        subtotal,
      ]
    );

    const orderId = toNumber(orderResult.rows[0]?.OrderId);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      throw new Error("Failed to generate the order ID.");
    }

    const orderNumber = `EL-${String(orderId).padStart(6, "0")}`;

    await client.query(
      `
        UPDATE public."Orders"
        SET "OrderNumber" = $1
        WHERE "OrderId" = $2;
      `,
      [orderNumber, orderId]
    );

    for (const item of orderItems) {
      await client.query(
        `
          INSERT INTO public."OrderItems" (
            "OrderId",
            "ServiceId",
            "ServiceName",
            "UnitPrice",
            "Unit",
            "Quantity",
            "LineTotal"
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7);
        `,
        [
          orderId,
          item.serviceId,
          item.serviceName,
          item.unitPrice,
          item.unit,
          item.quantity,
          item.lineTotal,
        ]
      );
    }

    await client.query(
      `
        INSERT INTO public."Schedules" (
          "OrderId",
          "AssignedStaffId",
          "ScheduleType",
          "ScheduleDate",
          "TimeSlot",
          "Address",
          "ScheduleStatus"
        )
        VALUES ($1, NULL, 'Pickup', $2, $3, $4, 'Scheduled');
      `,
      [
        orderId,
        pickupDate,
        input.pickupTimeSlot,
        pickupAddress,
      ]
    );

    await client.query(
      `
        INSERT INTO public."OrderStatusHistory" (
          "OrderId",
          "ChangedBy",
          "PreviousStatus",
          "NewStatus",
          "Notes"
        )
        VALUES ($1, $2, NULL, $3, $4);
      `,
      [
        orderId,
        customerId,
        INITIAL_ORDER_STATUS,
        "Order created by customer.",
      ]
    );

    const paymentResult = await client.query<{
      PaymentId: number;
    }>(
      `
        INSERT INTO public."Payments" (
          "OrderId",
          "PaymentMethod",
          "Amount",
          "PaymentStatus"
        )
        VALUES ($1, 'GCash', $2, 'Unpaid')
        RETURNING "PaymentId";
      `,
      [orderId, subtotal]
    );

    const paymentId = toNumber(paymentResult.rows[0]?.PaymentId);

    if (!Number.isInteger(paymentId) || paymentId <= 0) {
      throw new Error("Failed to create the payment record.");
    }

    // --------------------------------------------------
    // Notify Active Administrators
    // --------------------------------------------------

    const adminNotifications = await createAdminNotifications(
      client,
      {
        orderId,
        title: "New Order Received",
        message: `A new order ${orderNumber} has been placed and is awaiting payment.`,
        notificationType: "New Order",
      }
    );

    // Commit the order and its notifications together.
    await client.query("COMMIT");

    // Deliver real-time notifications after a successful commit.
    for (const notification of adminNotifications) {
      try {
        emitNotificationToUser(notification.userId, {
          notificationId: notification.notificationId,
        });
      } catch (error) {
        console.error(
          `[Socket.IO] Failed to notify admin ${notification.userId}:`,
          error
        );
      }
    }

    // Send email notification to the configured administrator.
    void sendNewOrderNotification({
      customerName: customerResult.rows[0].FullName,
      customerEmail: customerResult.rows[0].Email,
      orderNumber,
      services: orderItems
        .map(
          (item) =>
            `${item.serviceName} — ${item.quantity} ${item.unit} (₱${item.lineTotal.toFixed(2)})`
        )
        .join("\n"),
      pickupAddress,
      pickupDate,
      pickupTimeSlot: input.pickupTimeSlot,
      totalAmount: subtotal,
      specialInstructions: specialInstructions ?? undefined,
    }).catch((error) => {
      console.error("[New Order Email Notification] Failed:", error);
    });

    return {
      orderId,
      orderNumber,
      orderStatus: INITIAL_ORDER_STATUS,
      subtotal,
      totalAmount: subtotal,
      paymentId,
    };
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
}

// --------------------------------------------------
// Get Customer Orders
// --------------------------------------------------

export async function getCustomerOrders(
  customerId: number
): Promise<CustomerOrderListItem[]> {
  const pool = getDatabase();

  const result = await pool.query<{
    orderId: number;
    orderNumber: string;
    orderStatus: string;
    subtotal: number | string;
    totalAmount: number | string;
    createdAt: Date | string;
    pickupDate: Date | string;
    pickupTimeSlot: string;
    serviceName: string;
    itemCount: number | string;
    paymentStatus: string | null;
  }>(
    `
      SELECT
        o."OrderId" AS "orderId",
        o."OrderNumber" AS "orderNumber",
        o."OrderStatus" AS "orderStatus",
        o."Subtotal" AS "subtotal",
        o."TotalAmount" AS "totalAmount",
        o."CreatedAt" AS "createdAt",
        o."PickupDate" AS "pickupDate",
        o."PickupTimeSlot" AS "pickupTimeSlot",

        COALESCE(
          (
            SELECT STRING_AGG(oi."ServiceName", ', ')
            FROM public."OrderItems" oi
            WHERE oi."OrderId" = o."OrderId"
          ),
          'Laundry Service'
        ) AS "serviceName",

        (
          SELECT COUNT(*)
          FROM public."OrderItems" oi
          WHERE oi."OrderId" = o."OrderId"
        ) AS "itemCount",

        payment."PaymentStatus" AS "paymentStatus"

      FROM public."Orders" o

      LEFT JOIN LATERAL (
        SELECT p."PaymentStatus"
        FROM public."Payments" p
        WHERE p."OrderId" = o."OrderId"
        ORDER BY p."PaymentId" DESC
        LIMIT 1
      ) payment ON TRUE

      WHERE o."CustomerId" = $1

      ORDER BY
        o."CreatedAt" DESC,
        o."OrderId" DESC;
    `,
    [customerId]
  );

  return result.rows.map((order) => ({
    ...order,
    orderId: toNumber(order.orderId),
    subtotal: toNumber(order.subtotal),
    totalAmount: toNumber(order.totalAmount),
    createdAt: toUtcDate(order.createdAt)!,
    pickupDate: toDateOnlyUtc(order.pickupDate),
    itemCount: toNumber(order.itemCount),
  }));
}

// --------------------------------------------------
// Get Customer Order Details
// --------------------------------------------------

export async function getCustomerOrderById(
  customerId: number,
  orderId: number
): Promise<CustomerOrderDetail | null> {
  const pool = getDatabase();

  console.log("[Order Details] Starting order query...");

  const orderResult = await pool.query<{
    orderId: number;
    orderNumber: string;
    orderStatus: string;
    subtotal: number | string;
    totalAmount: number | string;
    createdAt: Date | string;
    pickupDate: Date | string;
    pickupTimeSlot: string;
    pickupAddress: string;
    specialInstructions: string | null;
    serviceName: string;
    itemCount: number | string;
    paymentId: number | null;
    paymentMethod: string | null;
    paymentAmount: number | string | null;
    paymentStatus: string | null;
    submittedAt: Date | string | null;
    scheduleId: number | null;
    scheduleDate: Date | string | null;
    scheduleTimeSlot: string | null;
    scheduleAddress: string | null;
    scheduleStatus: string | null;
  }>(
    `
      SELECT
        o."OrderId" AS "orderId",
        o."OrderNumber" AS "orderNumber",
        o."OrderStatus" AS "orderStatus",
        o."Subtotal" AS "subtotal",
        o."TotalAmount" AS "totalAmount",
        o."CreatedAt" AS "createdAt",
        o."PickupDate" AS "pickupDate",
        o."PickupTimeSlot" AS "pickupTimeSlot",
        o."PickupAddress" AS "pickupAddress",
        o."SpecialInstructions" AS "specialInstructions",

        COALESCE(
          (
            SELECT STRING_AGG(oi."ServiceName", ', ')
            FROM public."OrderItems" oi
            WHERE oi."OrderId" = o."OrderId"
          ),
          'Laundry Service'
        ) AS "serviceName",

        (
          SELECT COUNT(*)
          FROM public."OrderItems" oi
          WHERE oi."OrderId" = o."OrderId"
        ) AS "itemCount",

        payment."PaymentId" AS "paymentId",
        payment."PaymentMethod" AS "paymentMethod",
        payment."Amount" AS "paymentAmount",
        payment."PaymentStatus" AS "paymentStatus",
        payment."SubmittedAt" AS "submittedAt",

        schedule."ScheduleId" AS "scheduleId",
        schedule."ScheduleDate" AS "scheduleDate",
        schedule."TimeSlot" AS "scheduleTimeSlot",
        schedule."Address" AS "scheduleAddress",
        schedule."ScheduleStatus" AS "scheduleStatus"

      FROM public."Orders" o

      LEFT JOIN LATERAL (
        SELECT
          p."PaymentId",
          p."PaymentMethod",
          p."Amount",
          p."PaymentStatus",
          p."SubmittedAt"
        FROM public."Payments" p
        WHERE p."OrderId" = o."OrderId"
        ORDER BY p."PaymentId" DESC
        LIMIT 1
      ) payment ON TRUE

      LEFT JOIN LATERAL (
        SELECT
          s."ScheduleId",
          s."ScheduleDate",
          s."TimeSlot",
          s."Address",
          s."ScheduleStatus"
        FROM public."Schedules" s
        WHERE
          s."OrderId" = o."OrderId"
          AND s."ScheduleType" = 'Pickup'
        ORDER BY s."ScheduleId" DESC
        LIMIT 1
      ) schedule ON TRUE

      WHERE
        o."OrderId" = $1
        AND o."CustomerId" = $2;
    `,
    [orderId, customerId]
  );

  console.log("[Order Details] Order query completed.");

  const order = orderResult.rows[0];

  if (!order) {
    return null;
  }

  console.log("[Order Details] Starting items query...");

  const itemsResult = await pool.query<{
    orderItemId: number;
    serviceId: number;
    serviceName: string;
    unitPrice: number | string;
    unit: string;
    quantity: number | string;
    lineTotal: number | string;
  }>(
    `
      SELECT
        "OrderItemId" AS "orderItemId",
        "ServiceId" AS "serviceId",
        "ServiceName" AS "serviceName",
        "UnitPrice" AS "unitPrice",
        "Unit" AS "unit",
        "Quantity" AS "quantity",
        "LineTotal" AS "lineTotal"
      FROM public."OrderItems"
      WHERE "OrderId" = $1
      ORDER BY "OrderItemId" ASC;
    `,
    [orderId]
  );

  console.log("[Order Details] Items query completed.");

  console.log("[Order Details] Starting status history query...");

  const historyResult = await pool.query<{
    historyId: number;
    previousStatus: string | null;
    newStatus: string;
    notes: string | null;
    changedAt: Date | string;
    changedByName: string | null;
  }>(
    `
      SELECT
        h."HistoryId" AS "historyId",
        h."PreviousStatus" AS "previousStatus",
        h."NewStatus" AS "newStatus",
        h."Notes" AS "notes",
        h."ChangedAt" AS "changedAt",
        u."FullName" AS "changedByName"
      FROM public."OrderStatusHistory" h
      LEFT JOIN public."Users" u
        ON u."UserId" = h."ChangedBy"
      WHERE h."OrderId" = $1
      ORDER BY
        h."ChangedAt" ASC,
        h."HistoryId" ASC;
    `,
    [orderId]
  );

  console.log("[Order Details] Status history query completed.");

  return {
    orderId: toNumber(order.orderId),
    orderNumber: order.orderNumber,
    orderStatus: order.orderStatus,
    subtotal: toNumber(order.subtotal),
    totalAmount: toNumber(order.totalAmount),
    createdAt: toUtcDate(order.createdAt)!,
    pickupDate: toDateOnlyUtc(order.pickupDate),
    pickupTimeSlot: order.pickupTimeSlot,
    pickupAddress: order.pickupAddress,
    specialInstructions: order.specialInstructions,
    serviceName: order.serviceName,
    itemCount: toNumber(order.itemCount),
    paymentStatus: order.paymentStatus ?? null,

    payment: order.paymentId
      ? {
          paymentId: toNumber(order.paymentId),
          paymentMethod: order.paymentMethod!,
          amount: toNumber(order.paymentAmount),
          paymentStatus: order.paymentStatus!,
          submittedAt: toUtcDate(order.submittedAt),
        }
      : null,

    pickupSchedule: order.scheduleId
      ? {
          scheduleId: toNumber(order.scheduleId),
          scheduleDate: toDateOnlyUtc(order.scheduleDate!),
          timeSlot: order.scheduleTimeSlot!,
          address: order.scheduleAddress!,
          scheduleStatus: order.scheduleStatus!,
        }
      : null,

    items: itemsResult.rows.map((item) => ({
      ...item,
      orderItemId: toNumber(item.orderItemId),
      serviceId: toNumber(item.serviceId),
      unitPrice: toNumber(item.unitPrice),
      quantity: toNumber(item.quantity),
      lineTotal: toNumber(item.lineTotal),
    })),

    statusHistory: historyResult.rows.map((history) => ({
      ...history,
      historyId: toNumber(history.historyId),
      changedAt: toUtcDate(history.changedAt)!,
    })),
  };
}
