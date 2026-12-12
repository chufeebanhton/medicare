import type { RouteDefinition } from "../infrastructure/http/route.types.js";

export const health: RouteDefinition[] = [
    {
        method: "GET",
        path: "/check",
        handler: async () => ({ statusCode: 200, body: "OK" }),
        authRequired: false
    }
];