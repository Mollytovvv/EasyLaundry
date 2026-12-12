
import { getDatabase } from "../config/postgres.js";

export type AdminUserRole = "Customer" | "Staff" | "Admin";

export type AdminUserStatus =
  | "Active"
  | "Inactive"
  | "Pending Verification";

export interface AdminUser {
  userId: number;
  userCode: string;
  name: string;
  email: string;
  phone: string | null;
  role: AdminUserRole;
  status: AdminUserStatus;
  isEmailVerified: boolean;
  joined: Date;
}

export interface UpdateAdminUserStatusInput {
  userId: number;
  status: "Active" | "Inactive";
}

interface AdminUserRow {
  userId: number;
  name: string;
  email: string;
  phone: string | null;
  role: AdminUserRole;
  accountStatus: string;
  isEmailVerified: boolean;
  joined: Date;
}

interface AdminUserStatusRow {
  userId: number;
  userRole: AdminUserRole;
  accountStatus: string;
  isEmailVerified: boolean;
}

export class AdminUserError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 400) {
    super(message);
    this.name = "AdminUserError";
    this.statusCode = statusCode;
  }
}

export async function getAdminUsers(): Promise<AdminUser[]> {
  const pool = getDatabase();

  const result = await pool.query<AdminUserRow>(`
    SELECT
      "UserId" AS "userId",
      "FullName" AS name,
      "Email" AS email,
      "Phone" AS phone,
      "UserRole" AS role,
      "AccountStatus" AS "accountStatus",
      "IsEmailVerified" AS "isEmailVerified",
      "CreatedAt" AS joined
    FROM public."Users"
    ORDER BY "CreatedAt" DESC, "UserId" DESC;
  `);

  return result.rows.map((row) => {
    const isEmailVerified = Boolean(row.isEmailVerified);

    let status: AdminUserStatus;

    if (!isEmailVerified) {
      status = "Pending Verification";
    } else if (row.accountStatus === "Inactive") {
      status = "Inactive";
    } else {
      status = "Active";
    }

    return {
      userId: Number(row.userId),
      userCode: `USR-${String(row.userId).padStart(6, "0")}`,
      name: row.name,
      email: row.email,
      phone: row.phone ?? null,
      role: row.role,
      status,
      isEmailVerified,
      joined: row.joined,
    };
  });
}

export async function updateAdminUserStatus(
  input: UpdateAdminUserStatusInput
): Promise<{
  userId: number;
  previousStatus: AdminUserStatus;
  newStatus: "Active" | "Inactive";
}> {
  const { userId, status } = input;

  if (!Number.isInteger(userId) || userId <= 0) {
    throw new AdminUserError("Invalid user ID.");
  }

  if (status !== "Active" && status !== "Inactive") {
    throw new AdminUserError("Invalid account status.");
  }

  const pool = getDatabase();
  const client = await pool.connect();

  let transactionStarted = false;

  try {
    await client.query("BEGIN ISOLATION LEVEL SERIALIZABLE");
    transactionStarted = true;

    const userResult = await client.query<AdminUserStatusRow>(
      `
        SELECT
          "UserId" AS "userId",
          "UserRole" AS "userRole",
          "AccountStatus" AS "accountStatus",
          "IsEmailVerified" AS "isEmailVerified"
        FROM public."Users"
        WHERE "UserId" = $1
        FOR UPDATE;
      `,
      [userId]
    );

    if (userResult.rows.length === 0) {
      throw new AdminUserError("User not found.", 404);
    }

    const user = userResult.rows[0];

    if (user.userRole === "Admin") {
      throw new AdminUserError(
        "Administrator accounts cannot be modified here."
      );
    }

    if (!user.isEmailVerified) {
      throw new AdminUserError(
        "This account must complete email verification first."
      );
    }

    const previousStatus: AdminUserStatus =
      user.accountStatus === "Inactive" ? "Inactive" : "Active";

    if (previousStatus === status) {
      await client.query("COMMIT");
      transactionStarted = false;

      return {
        userId,
        previousStatus,
        newStatus: status,
      };
    }

    await client.query(
      `
        UPDATE public."Users"
        SET
          "AccountStatus" = $2,
          "UpdatedAt" = CURRENT_TIMESTAMP
        WHERE "UserId" = $1;
      `,
      [userId, status]
    );

    await client.query("COMMIT");
    transactionStarted = false;

    return {
      userId,
      previousStatus,
      newStatus: status,
    };
  } catch (error) {
    if (transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch {
        // Transaction may already have been rolled back.
      }
    }

    throw error;
  } finally {
    client.release();
  }
}
