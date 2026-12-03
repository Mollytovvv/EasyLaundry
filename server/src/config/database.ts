
import sql from "mssql/msnodesqlv8";
import dotenv from "dotenv";

dotenv.config();

const server =
  process.env.DB_SERVER || "DESKTOP-PQDTRCT\\SQLEXPRESS";

const database =
  process.env.DB_DATABASE || "EasyLaundryDB";

const config = {
  server,
  database,
  connectionString:
    `Driver={ODBC Driver 18 for SQL Server};` +
    `Server=${server};` +
    `Database=${database};` +
    `Trusted_Connection=Yes;` +
    `TrustServerCertificate=Yes;`,
  options: {
    trustedConnection: true,
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },
};

let pool: sql.ConnectionPool | null = null;

export async function connectDatabase(): Promise<sql.ConnectionPool> {
  try {
    if (pool?.connected) {
      return pool;
    }

    pool = await new sql.ConnectionPool(config).connect();

    console.log("Connected to SQL Server successfully.");

    return pool;
  } catch (error) {
    console.error("SQL Server connection failed:", error);
    pool = null;
    throw error;
  }
}

export function getDatabase(): sql.ConnectionPool {
  if (!pool?.connected) {
    throw new Error("Database connection has not been established.");
  }

  return pool;
}
