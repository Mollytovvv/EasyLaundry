
import { getDatabase } from "../config/postgres.js";

interface StatisticsRow {
  totalCustomers: number | string;
  totalOrders: number | string;
  verifiedRevenue: number | string;
  pendingPayments: number | string;
  customersThisMonth: number | string;
  customersLastMonth: number | string;
  ordersThisMonth: number | string;
  ordersLastMonth: number | string;
  revenueThisMonth: number | string;
  revenueLastMonth: number | string;
}

interface RecentOrderRow {
  orderId: number;
  orderNumber: string;
  customerName: string;
  serviceName: string | null;
  createdAt: Date;
  totalAmount: number | string;
  paymentStatus: string;
  orderStatus: string;
}

interface OrderStatusRow {
  status: string;
  count: number | string;
}

interface ServicePerformanceRow {
  serviceName: string;
  orders: number | string;
}

interface UpcomingScheduleRow {
  scheduleId: number;
  timeSlot: string;
  customerName: string;
  scheduleType: string;
  address: string;
  scheduleStatus: string;
}

function calculatePercentageChange(
  current: number,
  previous: number
): number {
  if (previous === 0) {
    return current > 0 ? 100 : 0;
  }

  return Number((((current - previous) / previous) * 100).toFixed(1));
}

export async function getAdminDashboardData() {
  const pool = getDatabase();

  const [
    statisticsResult,
    recentOrdersResult,
    orderStatusesResult,
    servicePerformanceResult,
    upcomingSchedulesResult,
  ] = await Promise.all([
    pool.query<StatisticsRow>(`
      WITH month_boundaries AS (
        SELECT
          (
            DATE_TRUNC(
              'month',
              CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Manila'
            ) AT TIME ZONE 'Asia/Manila'
          ) AT TIME ZONE 'UTC' AS current_month_start,

          (
            (
              DATE_TRUNC(
                'month',
                CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Manila'
              ) - INTERVAL '1 month'
            ) AT TIME ZONE 'Asia/Manila'
          ) AT TIME ZONE 'UTC' AS previous_month_start
      )

      SELECT
        (
          SELECT COUNT(*)
          FROM public."Users"
          WHERE "UserRole" = 'Customer'
            AND "AccountStatus" = 'Active'
            AND "IsEmailVerified" = TRUE
        ) AS "totalCustomers",

        (
          SELECT COUNT(*)
          FROM public."Orders"
        ) AS "totalOrders",

        (
          SELECT COALESCE(SUM("Amount"), 0)
          FROM public."Payments"
          WHERE "PaymentStatus" = 'Verified'
        ) AS "verifiedRevenue",

        (
          SELECT COUNT(*)
          FROM public."Payments"
          WHERE "PaymentStatus" = 'For Verification'
        ) AS "pendingPayments",

        (
          SELECT COUNT(*)
          FROM public."Users", month_boundaries
          WHERE "UserRole" = 'Customer'
            AND "AccountStatus" = 'Active'
            AND "IsEmailVerified" = TRUE
            AND "CreatedAt" >= current_month_start
        ) AS "customersThisMonth",

        (
          SELECT COUNT(*)
          FROM public."Users", month_boundaries
          WHERE "UserRole" = 'Customer'
            AND "AccountStatus" = 'Active'
            AND "IsEmailVerified" = TRUE
            AND "CreatedAt" >= previous_month_start
            AND "CreatedAt" < current_month_start
        ) AS "customersLastMonth",

        (
          SELECT COUNT(*)
          FROM public."Orders", month_boundaries
          WHERE "CreatedAt" >= current_month_start
        ) AS "ordersThisMonth",

        (
          SELECT COUNT(*)
          FROM public."Orders", month_boundaries
          WHERE "CreatedAt" >= previous_month_start
            AND "CreatedAt" < current_month_start
        ) AS "ordersLastMonth",

        (
          SELECT COALESCE(SUM("Amount"), 0)
          FROM public."Payments", month_boundaries
          WHERE "PaymentStatus" = 'Verified'
            AND "UpdatedAt" >= current_month_start
        ) AS "revenueThisMonth",

        (
          SELECT COALESCE(SUM("Amount"), 0)
          FROM public."Payments", month_boundaries
          WHERE "PaymentStatus" = 'Verified'
            AND "UpdatedAt" >= previous_month_start
            AND "UpdatedAt" < current_month_start
        ) AS "revenueLastMonth";
    `),

    pool.query<RecentOrderRow>(`
      SELECT
        o."OrderId" AS "orderId",
        o."OrderNumber" AS "orderNumber",
        u."FullName" AS "customerName",
        serviceList."serviceName",
        o."CreatedAt" AS "createdAt",
        o."TotalAmount" AS "totalAmount",
        COALESCE(p."PaymentStatus", 'Unpaid') AS "paymentStatus",
        o."OrderStatus" AS "orderStatus"

      FROM public."Orders" o

      INNER JOIN public."Users" u
        ON u."UserId" = o."CustomerId"

      LEFT JOIN LATERAL (
        SELECT STRING_AGG(item."ServiceName", ', ') AS "serviceName"
        FROM (
          SELECT DISTINCT oi."ServiceName"
          FROM public."OrderItems" oi
          WHERE oi."OrderId" = o."OrderId"
        ) item
      ) serviceList ON TRUE

      LEFT JOIN public."Payments" p
        ON p."OrderId" = o."OrderId"

      ORDER BY
        o."CreatedAt" DESC,
        o."OrderId" DESC

      LIMIT 5;
    `),

    pool.query<OrderStatusRow>(`
      SELECT
        statuses.status,
        COUNT(o."OrderId") AS count

      FROM (
        VALUES
          ('Awaiting Payment'),
          ('Confirmed'),
          ('Processing'),
          ('Ready for Delivery'),
          ('Completed'),
          ('Cancelled')
      ) AS statuses(status)

      LEFT JOIN public."Orders" o
        ON o."OrderStatus" = statuses.status

      GROUP BY statuses.status

      ORDER BY
        CASE statuses.status
          WHEN 'Awaiting Payment' THEN 1
          WHEN 'Confirmed' THEN 2
          WHEN 'Processing' THEN 3
          WHEN 'Ready for Delivery' THEN 4
          WHEN 'Completed' THEN 5
          WHEN 'Cancelled' THEN 6
        END;
    `),

    pool.query<ServicePerformanceRow>(`
      SELECT
        "ServiceName" AS "serviceName",
        COUNT(DISTINCT "OrderId") AS orders

      FROM public."OrderItems"

      GROUP BY "ServiceName"

      ORDER BY
        COUNT(DISTINCT "OrderId") DESC,
        "ServiceName" ASC

      LIMIT 4;
    `),

    pool.query<UpcomingScheduleRow>(`
      SELECT
        s."ScheduleId" AS "scheduleId",
        s."TimeSlot" AS "timeSlot",
        u."FullName" AS "customerName",
        s."ScheduleType" AS "scheduleType",
        s."Address" AS "address",
        s."ScheduleStatus" AS "scheduleStatus"

      FROM public."Schedules" s

      INNER JOIN public."Orders" o
        ON o."OrderId" = s."OrderId"

      INNER JOIN public."Users" u
        ON u."UserId" = o."CustomerId"

      WHERE
        s."ScheduleDate" = (
          CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Manila'
        )::date
        AND s."ScheduleStatus" IN ('Scheduled', 'In Progress')

      ORDER BY
        s."TimeSlot" ASC,
        s."ScheduleId" ASC

      LIMIT 3;
    `),
  ]);

  const statistics = statisticsResult.rows[0];

  if (!statistics) {
    throw new Error("Failed to retrieve admin dashboard statistics.");
  }

  const orderStatuses = orderStatusesResult.rows.map((status) => ({
    label: status.status,
    count: Number(status.count),
    percentage:
      Number(statistics.totalOrders) > 0
        ? Math.round(
            (Number(status.count) / Number(statistics.totalOrders)) * 100
          )
        : 0,
  }));

  const servicePerformance = servicePerformanceResult.rows.map(
    (service) => {
      const maxOrders = Math.max(
        ...servicePerformanceResult.rows.map((item) =>
          Number(item.orders)
        ),
        0
      );

      return {
        name: service.serviceName,
        orders: Number(service.orders),
        percentage:
          maxOrders > 0
            ? Math.round((Number(service.orders) / maxOrders) * 100)
            : 0,
      };
    }
  );

  return {
    statistics: {
      totalCustomers: Number(statistics.totalCustomers),
      totalOrders: Number(statistics.totalOrders),
      verifiedRevenue: Number(statistics.verifiedRevenue),
      pendingPayments: Number(statistics.pendingPayments),

      customerChange: calculatePercentageChange(
        Number(statistics.customersThisMonth),
        Number(statistics.customersLastMonth)
      ),

      orderChange: calculatePercentageChange(
        Number(statistics.ordersThisMonth),
        Number(statistics.ordersLastMonth)
      ),

      revenueChange: calculatePercentageChange(
        Number(statistics.revenueThisMonth),
        Number(statistics.revenueLastMonth)
      ),
    },

    recentOrders: recentOrdersResult.rows.map((order) => ({
      orderId: Number(order.orderId),
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      serviceName: order.serviceName || "No service listed",
      createdAt: order.createdAt,
      totalAmount: Number(order.totalAmount),
      paymentStatus: order.paymentStatus,
      orderStatus: order.orderStatus,
    })),

    orderStatuses,

    servicePerformance,

    upcomingSchedules: upcomingSchedulesResult.rows.map(
      (schedule) => ({
        scheduleId: Number(schedule.scheduleId),
        timeSlot: schedule.timeSlot,
        customerName: schedule.customerName,
        scheduleType: schedule.scheduleType,
        address: schedule.address,
        scheduleStatus: schedule.scheduleStatus,
      })
    ),
  };
}
