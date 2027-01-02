import type { RouteDefinition } from "../../../routes/types/route.type.js";
import { ApiError } from "../../../shared/responseHepler/index.js";
import { phoneController } from "./me.controller.js";


export function createPhoneRouter(): RouteDefinition[] {
  return [
    {
      method: "GET",
      path: "/",
      handler: (_body, _req, _params, authContext) => {
        if (!authContext) {
          throw new ApiError("UNAUTHORIZED");
        }
        return phoneController(authContext.userId);
      },
      authRequired: true,
    },
  ];
}