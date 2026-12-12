
import { Server } from "socket.io";
import type { Server as HttpServer } from "node:http";
import jwt, { type JwtPayload } from "jsonwebtoken";

import { getDatabase } from "../config/postgres.js";

interface AuthenticatedSocketUser {
  userId: number;
  fullName: string;
  email: string;
  role: string;
}

let notificationIO: Server | null = null;

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error(
      "JWT_SECRET must be configured with at least 32 characters."
    );
  }

  return secret;
}

export function initializeNotificationSocket(
  httpServer: HttpServer
): void {
  notificationIO = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:5173",
      credentials: true,
    },
  });

  notificationIO.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;

      if (typeof token !== "string" || !token.trim()) {
        return next(new Error("Authentication token is required."));
      }

      let decoded: string | JwtPayload;

      try {
        decoded = jwt.verify(token, getJwtSecret());
      } catch {
        return next(new Error("Invalid or expired authentication token."));
      }

      if (
        typeof decoded === "string" ||
        typeof decoded.userId !== "number" ||
        typeof decoded.email !== "string"
      ) {
        return next(new Error("Invalid authentication token payload."));
      }

      const result = await getDatabase().query(
        `
          SELECT
            "UserId",
            "FullName",
            "Email",
            "UserRole",
            "AccountStatus",
            "IsEmailVerified"
          FROM public."Users"
          WHERE "UserId" = $1
        `,
        [decoded.userId]
      );

      if (result.rows.length === 0) {
        return next(new Error("User account was not found."));
      }

      const user = result.rows[0];

      if (
        user.AccountStatus !== "Active" ||
        !user.IsEmailVerified
      ) {
        return next(new Error("User account is not active or verified."));
      }

      socket.data.user = {
        userId: user.UserId,
        fullName: user.FullName,
        email: user.Email,
        role: user.UserRole,
      } satisfies AuthenticatedSocketUser;

      next();
    } catch (error) {
      console.error("Socket authentication error:", error);
      next(new Error("Unable to authenticate socket connection."));
    }
  });

  notificationIO.on("connection", (socket) => {
    const user = socket.data.user as AuthenticatedSocketUser;

    socket.join(`user:${user.userId}`);

    console.log(
      `[Socket.IO] User ${user.userId} connected (${user.role}).`
    );

    socket.on("disconnect", (reason) => {
      console.log(
        `[Socket.IO] User ${user.userId} disconnected: ${reason}`
      );
    });
  });

  console.log("[Socket.IO] Notification server initialized.");
}

export function emitNotificationToUser(
  userId: number,
  notification: unknown
): void {
  if (!notificationIO) {
    console.warn(
      "[Socket.IO] Notification server is not initialized."
    );
    return;
  }

  notificationIO
    .to(`user:${userId}`)
    .emit("notification:new", notification);
}
