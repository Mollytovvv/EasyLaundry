
import dotenv from "dotenv";
import { Pool } from "pg";

dotenv.config();

const host = process.env.DB_HOST || "localhost";
const port = Number(process.env.DB_PORT || 5432);
const database = process.env.DB_NAME;
const user = process.env.DB_USER;
const password = process.env.DB_PASSWORD;
const sslEnabled = process.env.DB_SSL === "true";

console.log("[PostgreSQL] SSL enabled:", sslEnabled);
console.log("[PostgreSQL] Host configured:", host);

if (!database || !user || !password) {
  throw new Error(
    "Missing PostgreSQL environment variables. Check DB_NAME, DB_USER, and DB_PASSWORD."
  );
}

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("Invalid PostgreSQL DB_PORT configuration.");
}

let pool: Pool | null = null;

export async function connectDatabase(): Promise<Pool> {
  if (pool) {
    return pool;
  }

  const newPool = new Pool({
    host,
    port,
    database,
    user,
    password,
    ssl: sslEnabled
      ? { rejectUnauthorized: true }
      : undefined,
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
  });

  newPool.on("error", (error) => {
    console.error("Unexpected PostgreSQL pool error:", error);
  });

  try {
    await newPool.query("SELECT 1");

    pool = newPool;

    console.log("Connected to PostgreSQL successfully.");

    return pool;
  } catch (error) {
    console.error("PostgreSQL connection failed:", error);

    await newPool.end();

    throw error;
  }
}

export function getDatabase(): Pool {
  if (!pool) {
    throw new Error(
      "PostgreSQL connection has not been established."
    );
  }

  return pool;
}
