import type { RouteDefinition } from "../../routes/types/route.type.js";
import { checkCtrl } from "./health.controller.js";

export function createHealthRoutes(): RouteDefinition[] {
    return [
        {
            method: "GET",
            path: "/check/:doctor/a/:a",
            handler: (body, req, params, authContext) =>
                checkCtrl(body, req, params, authContext),
            authRequired: true,
        },
    ];
}
