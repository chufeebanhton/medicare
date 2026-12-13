// Step 3 (routes/index.ts)
// Đây là nơi phân luồng Request đến từng module Router.
import type { IncomingMessage, ServerResponse } from "node:http";

import { authRouter } from "./auth.routes.js";
// import { catalogRouter } from "./doctor.routes.js";
// import { appointmentRouter } from "./appointment.routes.js";

export function rootRouter(
req: IncomingMessage,
res: ServerResponse) {
  const url = new URL(
    req.url || "/",
    `http://${req.headers.host || "localhost"}`
  );

  const path = url.pathname;

  if (!path.startsWith("/api/v1")) {
    res.writeHead(404);
    res.end("Not Found");
    return;
  }

  if (path.startsWith("/api/v1/auth")) {
    return authRouter(req, res);
  }

//   if (
//     path.startsWith("/api/v1/doctors") ||
//     path.startsWith("/api/v1/specialties") ||
//     path.startsWith("/api/v1/facilities")
//   ) {
//     return catalogRouter(req, res);
//   }

//   if (path.startsWith("/api/v1/appointments")) {
//     return appointmentRouter(req, res);
//   }

  res.writeHead(404);
  res.end("Route Not Found");
}

// Root Router không cần biết bên trong Auth hay Appointment xử lý như thế nào. Nó chỉ cần biết Request thuộc module nào.