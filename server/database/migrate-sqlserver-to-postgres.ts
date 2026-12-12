import "dotenv/config";
import sql from "mssql/msnodesqlv8";
import { Pool, type PoolClient } from "pg";

type ColumnType = "plain" | "date" | "timestamp";

type TableConfig = {
  name: string;
  primaryKey: string;
  columns: Array<{ name: string; type?: ColumnType }>;
};

const expectedSourceCounts: Record<string, number> = {
  Users: 2,
  Services: 4,
  Orders: 1,
  OrderItems: 1,
  Payments: 1,
  PaymentReceipts: 1,
  PaymentVerifications: 1,
  Schedules: 1,
  OrderStatusHistory: 3,
  Notifications: 3,
  EmailVerificationTokens: 1,
  PasswordResetTokens: 0,
};

const tables: TableConfig[] = [
  {
    name: "Users",
    primaryKey: "UserId",
    columns: [
      { name: "UserId" }, { name: "FullName" }, { name: "Email" },
      { name: "Phone" }, { name: "PasswordHash" }, { name: "GoogleSubject" },
      { name: "AuthProvider" }, { name: "UserRole" }, { name: "AccountStatus" },
      { name: "IsEmailVerified" }, { name: "CreatedAt", type: "timestamp" },
      { name: "UpdatedAt", type: "timestamp" }, { name: "LastLoginAt", type: "timestamp" },
    ],
  },
  {
    name: "Services",
    primaryKey: "ServiceId",
    columns: [
      { name: "ServiceId" }, { name: "ServiceName" }, { name: "Description" },
      { name: "Category" }, { name: "Price" }, { name: "Unit" },
      { name: "EstimatedDuration" }, { name: "IsActive" },
      { name: "CreatedAt", type: "timestamp" }, { name: "UpdatedAt", type: "timestamp" },
    ],
  },
  {
    name: "Orders",
    primaryKey: "OrderId",
    columns: [
      { name: "OrderId" }, { name: "OrderNumber" }, { name: "CustomerId" },
      { name: "OrderStatus" }, { name: "PickupAddress" }, { name: "PickupDate", type: "date" },
      { name: "PickupTimeSlot" }, { name: "SpecialInstructions" }, { name: "Subtotal" },
      { name: "TotalAmount" }, { name: "CreatedAt", type: "timestamp" },
      { name: "UpdatedAt", type: "timestamp" },
    ],
  },
  {
    name: "OrderItems",
    primaryKey: "OrderItemId",
    columns: [
      { name: "OrderItemId" }, { name: "OrderId" }, { name: "ServiceId" },
      { name: "ServiceName" }, { name: "UnitPrice" }, { name: "Unit" },
      { name: "Quantity" }, { name: "LineTotal" },
    ],
  },
  {
    name: "Payments",
    primaryKey: "PaymentId",
    columns: [
      { name: "PaymentId" }, { name: "OrderId" }, { name: "PaymentMethod" },
      { name: "Amount" }, { name: "PaymentStatus" }, { name: "SubmittedAt", type: "timestamp" },
      { name: "CreatedAt", type: "timestamp" }, { name: "UpdatedAt", type: "timestamp" },
    ],
  },
  {
    name: "PaymentReceipts",
    primaryKey: "ReceiptId",
    columns: [
      { name: "ReceiptId" }, { name: "PaymentId" }, { name: "FileName" },
      { name: "StoragePath" }, { name: "MimeType" }, { name: "FileSize" },
      { name: "IsLatest" }, { name: "UploadedAt", type: "timestamp" },
    ],
  },
  {
    name: "PaymentVerifications",
    primaryKey: "VerificationId",
    columns: [
      { name: "VerificationId" }, { name: "PaymentId" }, { name: "VerifiedBy" },
      { name: "Decision" }, { name: "RejectionReason" }, { name: "VerifiedAt", type: "timestamp" },
    ],
  },
  {
    name: "Schedules",
    primaryKey: "ScheduleId",
    columns: [
      { name: "ScheduleId" }, { name: "OrderId" }, { name: "AssignedStaffId" },
      { name: "ScheduleType" }, { name: "ScheduleDate", type: "date" },
      { name: "TimeSlot" }, { name: "Address" }, { name: "ScheduleStatus" },
      { name: "CreatedAt", type: "timestamp" },
    ],
  },
  {
    name: "OrderStatusHistory",
    primaryKey: "HistoryId",
    columns: [
      { name: "HistoryId" }, { name: "OrderId" }, { name: "ChangedBy" },
      { name: "PreviousStatus" }, { name: "NewStatus" }, { name: "Notes" },
      { name: "ChangedAt", type: "timestamp" },
    ],
  },
  {
    name: "Notifications",
    primaryKey: "NotificationId",
    columns: [
      { name: "NotificationId" }, { name: "UserId" }, { name: "OrderId" },
      { name: "Title" }, { name: "Message" }, { name: "NotificationType" },
      { name: "IsRead" }, { name: "EmailStatus" }, { name: "EmailSentAt", type: "timestamp" },
      { name: "EmailError" }, { name: "CreatedAt", type: "timestamp" },
    ],
  },
  {
    name: "EmailVerificationTokens",
    primaryKey: "TokenId",
    columns: [
      { name: "TokenId" }, { name: "UserId" }, { name: "TokenHash" },
      { name: "ExpiresAt", type: "timestamp" }, { name: "UsedAt", type: "timestamp" },
      { name: "CreatedAt", type: "timestamp" },
    ],
  },
  {
    name: "PasswordResetTokens",
    primaryKey: "TokenId",
    columns: [
      { name: "TokenId" }, { name: "UserId" }, { name: "TokenHash" },
      { name: "ExpiresAt", type: "timestamp" }, { name: "UsedAt", type: "timestamp" },
      { name: "CreatedAt", type: "timestamp" },
    ],
  },
];

const sourceServer = process.env.DB_SERVER || "DESKTOP-PQDTRCT\\SQLEXPRESS";
const sourceDatabase = process.env.DB_DATABASE || "EasyLaundryDB";

const sourceConfig = {
  server: sourceServer,
  database: sourceDatabase,
  connectionString:
    `Driver={ODBC Driver 18 for SQL Server};` +
    `Server=${sourceServer};` +
    `Database=${sourceDatabase};` +
    "Trusted_Connection=Yes;" +
    "TrustServerCertificate=Yes;",
  options: { trustedConnection: true },
  pool: { max: 5, min: 0, idleTimeoutMillis: 30000 },
};

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

function makeSourceSelect(table: TableConfig): string {
  const selectedColumns = table.columns.map(({ name, type }) => {
    const identifier = `[${name}]`;
    if (type === "timestamp") {
      // datetime2 values are UTC by application convention. Convert to a
      // timezone-free ISO string so node-postgres cannot shift the wall time.
      return `CONVERT(varchar(33), ${identifier}, 126) AS ${identifier}`;
    }
    if (type === "date") {
      return `CONVERT(char(10), ${identifier}, 23) AS ${identifier}`;
    }
    return identifier;
  });

  return `SELECT ${selectedColumns.join(", ")} FROM dbo.[${table.name}] ORDER BY [${table.primaryKey}]`;
}

function makeInsert(table: TableConfig): string {
  const columns = table.columns.map(({ name }) => `"${name}"`).join(", ");
  const placeholders = table.columns.map((_, index) => `$${index + 1}`).join(", ");
  return `INSERT INTO "${table.name}" (${columns}) VALUES (${placeholders})`;
}

async function assertTargetIsEmpty(client: PoolClient): Promise<void> {
  for (const table of tables) {
    const result = await client.query(`SELECT COUNT(*)::int AS count FROM "${table.name}"`);
    const count = result.rows[0].count as number;
    if (count !== 0) {
      throw new Error(
        `Target table "${table.name}" is not empty (${count} rows). ` +
        "Migration stopped without inserting data.",
      );
    }
  }
}

async function synchronizeIdentitySequences(client: PoolClient): Promise<void> {
  for (const table of tables) {
    await client.query(
      `SELECT setval(` +
        `pg_get_serial_sequence('"${table.name}"', '${table.primaryKey}'), ` +
        `COALESCE(MAX("${table.primaryKey}"), 1), ` +
        `COUNT(*) > 0` +
      `) FROM "${table.name}"`,
    );
  }
}

async function main(): Promise<void> {
  const pgPool = new Pool({
    host: requiredEnv("DB_HOST"),
    port: Number(process.env.DB_PORT || 5432),
    database: requiredEnv("DB_NAME"),
    user: requiredEnv("DB_USER"),
    password: requiredEnv("DB_PASSWORD"),
    max: 5,
    connectionTimeoutMillis: 10000,
    idleTimeoutMillis: 30000,
  });

  const sourcePool = new sql.ConnectionPool(sourceConfig);
  let targetClient: PoolClient | undefined;
  let transactionStarted = false;

  try {
    console.log(`Connecting to source SQL Server database: ${sourceDatabase}`);
    await sourcePool.connect();

    console.log("Connecting to target PostgreSQL database...");
    targetClient = await pgPool.connect();

    const sourceRows = new Map<string, Record<string, unknown>[]>();
    let totalSourceRows = 0;

    console.log("Reading source records (read-only)...");
    for (const table of tables) {
      const result = await sourcePool.request().query(makeSourceSelect(table));
      sourceRows.set(table.name, result.recordset as Record<string, unknown>[]);
      totalSourceRows += result.recordset.length;
      const expectedCount = expectedSourceCounts[table.name];
      if (result.recordset.length !== expectedCount) {
        throw new Error(
          `Unexpected source count for "${table.name}": expected=${expectedCount}, actual=${result.recordset.length}. ` +
          "Migration stopped before opening the PostgreSQL transaction.",
        );
      }
      console.log(`  ${table.name}: ${result.recordset.length} source row(s) verified`);
    }

    console.log(`Total source rows: ${totalSourceRows}`);

    await targetClient.query("BEGIN");
    transactionStarted = true;

    await assertTargetIsEmpty(targetClient);

    console.log("Importing records into PostgreSQL...");
    const migratedCounts = new Map<string, number>();

    for (const table of tables) {
      const rows = sourceRows.get(table.name) ?? [];
      const insertSql = makeInsert(table);

      for (const row of rows) {
        const values = table.columns.map(({ name }) => row[name] ?? null);
        await targetClient.query(insertSql, values);
      }

      migratedCounts.set(table.name, rows.length);
      console.log(`  ${table.name}: ${rows.length} row(s) inserted`);
    }

    console.log("Synchronizing PostgreSQL identity sequences...");
    await synchronizeIdentitySequences(targetClient);

    console.log("Verifying imported row counts inside the transaction...");
    let totalTargetRows = 0;

    for (const table of tables) {
      const result = await targetClient.query(
        `SELECT COUNT(*)::int AS count FROM "${table.name}"`,
      );
      const targetCount = result.rows[0].count as number;
      const sourceCount = migratedCounts.get(table.name) ?? 0;

      if (targetCount !== sourceCount) {
        throw new Error(
          `Row-count mismatch for "${table.name}": source=${sourceCount}, target=${targetCount}`,
        );
      }

      totalTargetRows += targetCount;
      console.log(`  ${table.name}: source=${sourceCount}, target=${targetCount} OK`);
    }

    if (totalTargetRows !== totalSourceRows) {
      throw new Error(
        `Total row-count mismatch: source=${totalSourceRows}, target=${totalTargetRows}`,
      );
    }

    await targetClient.query("COMMIT");
    transactionStarted = false;

    console.log("\nDATA MIGRATION COMMITTED SUCCESSFULLY.");
    console.log(`Total records migrated: ${totalTargetRows}`);
    console.log("SQL Server source records were only read and were not modified.");
  } catch (error) {
    if (targetClient && transactionStarted) {
      try {
        await targetClient.query("ROLLBACK");
        console.error("PostgreSQL transaction rolled back.");
      } catch (rollbackError) {
        console.error("PostgreSQL rollback failed:", rollbackError);
      }
    }
    throw error;
  } finally {
    targetClient?.release();
    await Promise.allSettled([sourcePool.close(), pgPool.end()]);
  }
}

main().catch((error: unknown) => {
  console.error("DATA MIGRATION FAILED:", error);
  process.exitCode = 1;
});
