
import { getDatabase } from "../config/postgres.js";

export interface AdminSearchResult {
  id: string;
  title: string;
  subtitle: string;
  status?: string;
  path: string;
}

export interface AdminSearchResults {
  users: AdminSearchResult[];
  orders: AdminSearchResult[];
  payments: AdminSearchResult[];
  services: AdminSearchResult[];
}

export async function searchAdminRecords(
  rawQuery: string
): Promise<AdminSearchResults> {
  const query = rawQuery.trim().slice(0, 100);

  if (query.length < 2) {
    return {
      users: [],
      orders: [],
      payments: [],
      services: [],
    };
  }

  const pool = getDatabase();
  const pattern = `%${query}%`;
  const numericId = /^\d+$/.test(query) ? Number(query) : null;

  const [usersResult, ordersResult, paymentsResult, servicesResult] =
    await Promise.all([
      pool.query(
        `
          SELECT
            "UserId" AS "id",
            "FullName" AS "name",
            "Email" AS "email",
            "UserRole" AS "role",
            "AccountStatus" AS "status"
          FROM public."Users"
          WHERE "UserRole" IN ('Customer', 'Staff')
            AND (
              "FullName" ILIKE $1
              OR "Email" ILIKE $1
              OR COALESCE("Phone", '') ILIKE $1
              OR "UserRole" ILIKE $1
              OR (
                $2::integer IS NOT NULL
                AND "UserId" = $2
              )
            )
          ORDER BY "CreatedAt" DESC, "UserId" DESC
          LIMIT 5;
        `,
        [pattern, numericId]
      ),

      pool.query(
        `
          SELECT
            o."OrderId" AS "id",
            o."OrderNumber" AS "orderNumber",
            u."FullName" AS "customerName",
            u."Email" AS "customerEmail",
            o."OrderStatus" AS "status"
          FROM public."Orders" o
          INNER JOIN public."Users" u
            ON u."UserId" = o."CustomerId"
          WHERE
            o."OrderNumber" ILIKE $1
            OR u."FullName" ILIKE $1
            OR u."Email" ILIKE $1
            OR o."OrderStatus" ILIKE $1
            OR (
              $2::integer IS NOT NULL
              AND o."OrderId" = $2
            )
            OR EXISTS (
              SELECT 1
              FROM public."OrderItems" oi
              WHERE oi."OrderId" = o."OrderId"
                AND oi."ServiceName" ILIKE $1
            )
          ORDER BY o."CreatedAt" DESC, o."OrderId" DESC
          LIMIT 5;
        `,
        [pattern, numericId]
      ),

      pool.query(
        `
          SELECT
            p."PaymentId" AS "id",
            p."PaymentStatus" AS "status",
            p."PaymentMethod" AS "method",
            o."OrderNumber" AS "orderNumber",
            u."FullName" AS "customerName",
            u."Email" AS "customerEmail"
          FROM public."Payments" p
          INNER JOIN public."Orders" o
            ON o."OrderId" = p."OrderId"
          INNER JOIN public."Users" u
            ON u."UserId" = o."CustomerId"
          WHERE
            p."PaymentStatus" ILIKE $1
            OR p."PaymentMethod" ILIKE $1
            OR o."OrderNumber" ILIKE $1
            OR u."FullName" ILIKE $1
            OR u."Email" ILIKE $1
            OR (
              $2::integer IS NOT NULL
              AND p."PaymentId" = $2
            )
          ORDER BY p."CreatedAt" DESC, p."PaymentId" DESC
          LIMIT 5;
        `,
        [pattern, numericId]
      ),

      pool.query(
        `
          SELECT
            "ServiceId" AS "id",
            "ServiceName" AS "name",
            "Category" AS "category",
            "IsActive" AS "isActive"
          FROM public."Services"
          WHERE
            "ServiceName" ILIKE $1
            OR COALESCE("Category", '') ILIKE $1
            OR COALESCE("Description", '') ILIKE $1
            OR (
              $2::integer IS NOT NULL
              AND "ServiceId" = $2
            )
          ORDER BY "ServiceName" ASC
          LIMIT 5;
        `,
        [pattern, numericId]
      ),
    ]);

  return {
    users: usersResult.rows.map((row) => ({
      id: String(row.id),
      title: row.name,
      subtitle: `${row.role} · ${row.email}`,
      status: row.status,
      path: "/admin/users",
    })),

    orders: ordersResult.rows.map((row) => ({
      id: String(row.id),
      title: row.orderNumber,
      subtitle: `Customer: ${row.customerName} · ${row.customerEmail}`,
      status: row.status,
      path: "/admin/orders",
    })),

    payments: paymentsResult.rows.map((row) => ({
      id: String(row.id),
      title: `Payment #${row.id}`,
      subtitle: `${row.orderNumber} · ${row.customerName} · ${row.method}`,
      status: row.status,
      path: "/admin/payments",
    })),

    services: servicesResult.rows.map((row) => ({
      id: String(row.id),
      title: row.name,
      subtitle: row.category || "Laundry service",
      status: row.isActive ? "Active" : "Inactive",
      path: "/admin/services",
    })),
  };
}
