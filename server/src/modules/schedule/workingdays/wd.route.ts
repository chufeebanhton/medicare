import type { RouteDefinition } from "../../../routes/types/route.type.js";
import { wdController } from "./wd.controller.js";

export function createWdRouter(): RouteDefinition[] {
  return [
    {
      method: "GET",
      path: "/workingdays",
      handler: (_body, _req, _params, _authContext, query?: URLSearchParams) => {
        const doctorId = query?.get("doctorId");

        return wdController(parseInt(doctorId!));
      },
      authRequired: false,
    },
  ];
}