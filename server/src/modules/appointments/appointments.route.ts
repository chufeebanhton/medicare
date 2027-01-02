import { RouteDefinition } from "../../routes/types/route.type.js";
import { appointmentsController } from "./appointments.controller.js";
import { AuthContext } from "../../routes/types/route.type.js";
import { ApiError } from "../../shared/responseHepler/index.js";

export function createAppointmentRouter(): RouteDefinition[] {
  return [
    {
      method: "POST",
      path: "/",
      handler: (
        body: unknown,
        _req,
        _params,
        authContext: AuthContext | undefined,
      ) => {
        if (authContext === undefined) {
          throw new ApiError("UNAUTHORIZED");
        }

        return appointmentsController(body, authContext);
      },
      authRequired: true,
    },
  ];
}
