import type { RouteDefinition } from "../../routes/types/route.type.js";
import { hospitalController } from "./hospital.controller.js";

export function createHpRouter(): RouteDefinition[] {
  return [
    {
      method: "GET",
      path: "/",
      handler: (_body, _req, _params, _authContext, query?: URLSearchParams) => {
        const value = query?.get("value") ?? undefined;
        return hospitalController(value!);
      },
      authRequired: false,
    },
  ];
}
