// Step 4 (routes/auth.routes.ts)
// Ví dụ Auth Router: đây là nơi chia luồng chính cho phần Login và Register
// Với các luồng API khác em dựa vào đây mà làm nhé
import type { IncomingMessage, ServerResponse } from "node:http";

import {
  loginController,
  registerController,
  logoutController
} from "../controllers/auth.controller.js";

export function authRouter(req: IncomingMessage, res: ServerResponse) {
  const method = req.method;
  const path = new URL(
    req.url || "/",
    `http://${req.headers.host || "localhost"}`
  ).pathname;

  if (method === "POST" && path === "/api/v1/auth/login") {
    return loginController(req, res);
  }

  if (method === "POST" && path === "/api/v1/auth/register") {
    return registerController(req, res);
  }
  if (method === "POST" && path === "/api/v1/auth/logout"){
    return logoutController(req, res);
  }

  res.writeHead(404);
  res.end("Auth Route Not Found");
}