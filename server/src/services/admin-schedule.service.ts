
import { getDatabase } from "../config/postgres.js";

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
  createdAt: Date;
}

function mapSchedule(row: Record<string, any>): AdminSchedule {
  const scheduleId = Number(row.scheduleId);

  return {
    scheduleId,
    scheduleCode: `SCH-${String(scheduleId).padStart(6, "0")}`,
    orderId: Number(row.orderId),
    orderNumber: row.orderNumber,
    customerName: row.customerName,
    type: row.scheduleType,
    date: String(row.scheduleDate).slice(0, 10),
    time: String(row.timeSlot).slice(0, 5),
    address: row.address,
    status: row.orderStatus,
    createdAt: row.createdAt,
  };
}

export async function getAdminSchedules(): Promise<AdminSchedule[]> {
  const pool = getDatabase();

  const result = await pool.query(`
    SELECT
      s."ScheduleId" AS "scheduleId",
      s."OrderId" AS "orderId",
      o."OrderNumber" AS "orderNumber",
      u."FullName" AS "customerName",
      s."ScheduleType" AS "scheduleType",
      TO_CHAR(s."ScheduleDate", 'YYYY-MM-DD') AS "scheduleDate",
      s."TimeSlot" AS "timeSlot",
      s."Address" AS "address",
      o."OrderStatus" AS "orderStatus",
      s."CreatedAt" AS "createdAt"
    FROM public."Schedules" s
    INNER JOIN public."Orders" o
      ON o."OrderId" = s."OrderId"
    INNER JOIN public."Users" u
      ON u."UserId" = o."CustomerId"
    ORDER BY
      s."ScheduleDate" ASC,
      s."TimeSlot" ASC,
      s."ScheduleId" DESC;
  `);

  return result.rows.map(mapSchedule);
}
