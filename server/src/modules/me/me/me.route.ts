import type { RouteDefinition } from "../../../routes/types/route.type.js";
import { ApiError } from "../../../shared/responseHepler/index.js";
import { meController } from "./me.controller.js";


export function createMeRouter(): RouteDefinition[] {
  return [
    {
      method: "GET",
      path: "/",
      handler: (_body, _req, _params, authContext, query) => {
        if (!authContext) {
          throw new ApiError("UNAUTHORIZED");
        }
        return meController(query ?? new URLSearchParams(), authContext.userId);
      },
      authRequired: true,
    },
  ];
}