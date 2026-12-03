
import "dotenv/config";

import app from "./app.js";
import { connectDatabase } from "./config/database.js";

const PORT = Number(process.env.PORT) || 5000;

async function startServer(): Promise<void> {
  try {
    await connectDatabase();

    app.listen(PORT, () => {
      console.log("-----------------------------------");
      console.log("       EasyLaundry API Server");
      console.log("-----------------------------------");
      console.log(`Server running: http://localhost:${PORT}`);
      console.log(`Health check:   http://localhost:${PORT}/api/health`);
      console.log(`Authentication: http://localhost:${PORT}/api/auth`);
      console.log("-----------------------------------");
    });
  } catch (error) {
    console.error("Failed to start EasyLaundry API:", error);
    process.exit(1);
  }
}

startServer();
