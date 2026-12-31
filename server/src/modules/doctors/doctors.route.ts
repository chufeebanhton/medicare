import type { RouteDefinition } from "../../routes/types/route.type.js";
import { doctorsController } from "./doctors.controller.js";
import { IncomingMessage } from "node:http";

export function createDoctorsRouter(): RouteDefinition[] {
  return [
    {
      method: "GET",
      path: "/",
      handler: (_body: unknown, req: IncomingMessage) => {
        const url = new URL(req.url ?? "/", "http://localhost");
        return doctorsController(url.searchParams);
      },
      authRequired: false,
    },
  ];
}
