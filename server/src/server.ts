
import "dotenv/config";

import { createServer } from "node:http";

import app from "./app.js";
import { connectDatabase } from "./config/postgres.js";
import { initializeNotificationSocket } from "./sockets/notification.socket.js";

const PORT = Number(process.env.PORT) || 5000;

const httpServer = createServer(app);

initializeNotificationSocket(httpServer);

async function startServer(): Promise<void> {
  try {
    await connectDatabase();

    httpServer.listen(PORT, () => {
      console.log("-----------------------------------");
      console.log("       EasyLaundry API Server");
      console.log("-----------------------------------");
      console.log(`Server running: http://localhost:${PORT}`);
      console.log(`Health check:   http://localhost:${PORT}/api/health`);
      console.log(`Authentication: http://localhost:${PORT}/api/auth`);
      console.log("Database:       PostgreSQL");
      console.log("Socket.IO:      Enabled");
      console.log("-----------------------------------");
    });
  } catch (error) {
    console.error("Failed to start EasyLaundry API:", error);
    process.exit(1);
  }
}

startServer();
