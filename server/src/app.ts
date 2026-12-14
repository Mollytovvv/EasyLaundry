
import express from "express";
import cors from "cors";
import helmet from "helmet";

import { getDatabase } from "./config/postgres.js";

import authRoutes from "./routes/auth.routes.js";
import accountRoutes from "./routes/account.routes.js";
import servicesRoutes from "./routes/services.routes.js";
import customerRoutes from "./routes/customer.routes.js";
import paymentRoutes from "./routes/payment.routes.js";

import adminPaymentRoutes from "./routes/admin-payment.routes.js";
import adminDashboardRoutes from "./routes/admin-dashboard.routes.js";
import adminOrderRoutes from "./routes/admin-order.routes.js";
import adminUserRoutes from "./routes/admin-user.routes.js";
import adminScheduleRoutes from "./routes/admin-schedule.routes.js";
import adminSettingsRoutes from "./routes/admin-settings.routes.js";
import adminSearchRoutes from "./routes/admin-search.routes.js";

import notificationRoutes from "./routes/notification.routes.js";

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
// Request Logger
// --------------------------------------------------

app.use((req, res, next) => {
  console.log(`[API] ${req.method} ${req.url}`);
  next();
});

// --------------------------------------------------
// API Health Check
// GET /api/health
// --------------------------------------------------

app.get("/api/health", async (_req, res) => {
  try {
    const pool = getDatabase();

    const result = await pool.query(`
      SELECT
        current_database() AS "databaseName",
        current_user AS "databaseUser",
        NOW() AS "serverTime"
    `);

    res.status(200).json({
      success: true,
      message: "EasyLaundry API and database are operational.",
      database: result.rows[0],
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
// API Routes
// --------------------------------------------------

app.use("/api/auth", authRoutes);
app.use("/api/account", accountRoutes);
app.use("/api/services", servicesRoutes);
app.use("/api/customer", customerRoutes);
app.use("/api/payments", paymentRoutes);

// --------------------------------------------------
// Admin API Routes
// --------------------------------------------------

app.use("/api/admin/payments", adminPaymentRoutes);
app.use("/api/admin/dashboard", adminDashboardRoutes);
app.use("/api/admin/orders", adminOrderRoutes);
app.use("/api/admin/users", adminUserRoutes);
app.use("/api/admin/schedules", adminScheduleRoutes);
app.use("/api/admin/settings", adminSettingsRoutes);
app.use("/api/admin/search", adminSearchRoutes);

// --------------------------------------------------
// Notification Routes
// --------------------------------------------------

app.use("/api/notifications", notificationRoutes);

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
