import type { AuthController } from "../modules/auth/auth.controller.js";
import { createAuthRouter } from "./auth.router.js";
import { health } from "./health.router.js";
import type { RouteGroup } from "../infrastructure/http/route.types.js";

export function registerRouters(
    authController: AuthController,
): RouteGroup[] {
    return [
        {
            prefix: "/api/v1/auth",
            router: createAuthRouter(authController),
        },
        {
            prefix: "/api/v1/health",
            router: health
        }
    ];
}