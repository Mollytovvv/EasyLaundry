
import express from "express";
import cors from "cors";
import helmet from "helmet";

import { connectDatabase } from "./config/database.js";
import authRoutes from "./routes/auth.routes.js";

const app = express();

// --------------------------------------------------
// Security Middleware
// --------------------------------------------------

app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);

// --------------------------------------------------
// Request Parsing
// --------------------------------------------------

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// --------------------------------------------------
// API Health Check
// GET /api/health
// --------------------------------------------------

app.get("/api/health", async (_req, res) => {
  try {
    const pool = await connectDatabase();

    const result = await pool.request().query(`
      SELECT
        DB_NAME() AS databaseName,
        @@SERVERNAME AS serverName,
        GETDATE() AS serverTime
    `);

    res.status(200).json({
      success: true,
      message: "EasyLaundry API and database are operational.",
      database: result.recordset[0],
    });
  } catch (error) {
    console.error("Health check failed:", error);

    res.status(503).json({
      success: false,
      message: "API is running, but database connection failed.",
    });
  }
});

// --------------------------------------------------
// Authentication Routes
// Base URL: /api/auth
// --------------------------------------------------

app.use("/api/auth", authRoutes);

// --------------------------------------------------
// 404 Handler
// --------------------------------------------------

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: "The requested API endpoint does not exist.",
  });
});

export default app;
