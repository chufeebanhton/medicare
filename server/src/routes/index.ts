import type { RouteGroup } from "./types/route.type.js";

import { createHealthRoutes } from "../modules/health/health.route.js";

const API_PREFIX = process.env.API_PREFIX ?? "/api/v1";



export function registerRoutes(): Map<string, RouteGroup> {
    const healthGroup: RouteGroup = {
        prefix: `${API_PREFIX.replace(/\/+$/, "")}/health`,
        router: createHealthRoutes(),
    };

    return new Map([
        [
            healthGroup.prefix, healthGroup
        ]
    ]);
}
