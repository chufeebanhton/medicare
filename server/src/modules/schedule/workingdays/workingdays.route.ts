import { RouteDefinition } from "../../../routes/types/route.type.js";
import { doctorWorkingDaysController } from "./workingdays.controller.js";
import { IncomingMessage } from "node:http";

export function createWorkingDaysRouter(): RouteDefinition {
  return {
    method: "GET",
    path: "/workingdays",
    handler: (_body: unknown, req: IncomingMessage) => {
      const url = new URL(req.url ?? "/", "http://localhost");
      return doctorWorkingDaysController(url.searchParams);
    },
    authRequired: true,
  };
}
