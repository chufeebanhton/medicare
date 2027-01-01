import type { RouteDefinition } from "../../../routes/types/route.type.js";
import { slotsController } from "./slots.controller.js";
import { IncomingMessage } from "node:http";

export function createSlotsRouter(): RouteDefinition {
  return {
    method: "GET",
    path: "/slots",
    handler: (_body: unknown, req: IncomingMessage) => {
      const url = new URL(req.url ?? "/", "http://localhost");
      return slotsController(url.searchParams);
    },
    authRequired: true,
  };
}
