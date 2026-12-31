import type { RouteDefinition } from "../../../routes/types/route.type.js";
import { wdController } from "./wd.controller.js";

export function createWdRouter(): RouteDefinition[] {
  return [
    {
      method: "GET",
      path: "/workingdays?doctorId=Id",
      handler: (_body, _req, _params: unknown) => {
          console.log(_params)
        return wdController()
      },
      authRequired: false,
    },
  ];
}