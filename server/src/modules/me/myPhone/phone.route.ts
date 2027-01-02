import type { RouteDefinition } from "../../../routes/types/route.type.js";
import { ApiError } from "../../../shared/responseHepler/index.js";
import { myPhoneController } from "./phone.controller.js";

export function createPhoneRouter(): RouteDefinition[] {
  return [
    {
      method: "GET",
      path: "/phone",
      handler: (_body, _req, _params, authContext, query) => {
        if (!authContext) {
          throw new ApiError("UNAUTHORIZED");
        }

        if (query && query.size > 0) {
          throw new ApiError("INVALID_REQUEST");
        }
        
        return myPhoneController(authContext.userId);
      },
      authRequired: true,
    },
  ];
}