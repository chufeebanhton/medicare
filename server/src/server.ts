import {
  createServer,
  type IncomingMessage,
  type Server,
  type ServerResponse,
} from "node:http";
import { serverConfig } from "./config/server.config.js";
import { sendSuccess } from "./shared/http/response.util.js";
import { Router } from "./shared/http/router.js";

export interface AppServer {
  httpServer: Server;
  router: Router;
}

export function createAppServer(): AppServer {
  const router = new Router();

  // Endpoint kiểm tra tình trạng hoạt động của Server
  router.get("/", ({ res }) => {
    sendSuccess(res, {
      service: "MediCare Backend API",
      status: "running",
      environment: serverConfig.nodeEnv,
      timestamp: new Date().toISOString(),
    });
  });

  const httpServer = createServer(
    (req: IncomingMessage, res: ServerResponse) => {
      void router.handle(req, res);
    }
  );

  return { httpServer, router };
}

export function startServer(port: number = serverConfig.port): Promise<Server> {
  const { httpServer } = createAppServer();

  return new Promise<Server>((resolve, reject) => {
    httpServer.once("error", (error: NodeJS.ErrnoException) => {
      if (error.code === "EADDRINUSE") {
        console.error(
          `[Server Error] Port ${port} đã được sử dụng. Vui longf giải phóng cổng hoặc thay đổi PORT in .env.`
        );
      }
      reject(error);
    });

    httpServer.listen(port, () => {
      console.log(
        `[MediCare Server] Listening on http://localhost:${port} (${serverConfig.nodeEnv})`
      );
      resolve(httpServer);
    });
  });
}