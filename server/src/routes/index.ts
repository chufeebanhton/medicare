import { authRouter } from "./auth.router.js";
import { health } from "./health.router.js";
import type { RouteGroup } from "../infrastructure/http/route.types.js";

export function registerRouters(): RouteGroup[] {
    return [
        {
            prefix: "/api/v1/auth",
            router: authRouter,
        },
        {
            prefix: "/api/v1/health",
            router: health
        }
    ];
}