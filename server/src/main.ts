import { serverConfig } from "./config/server.config.js";
import { startServer } from "./server.js";

async function bootstrap(): Promise<void> {
  try {
    await startServer(serverConfig.port);
  } catch (error) {
    console.error("[MediCare Bootstrap] Failed to start server:", error);
    process.exit(1);
  }
}

void bootstrap();