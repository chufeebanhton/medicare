import type { AuthController } from "../modules/auth/auth.controller.js";
import type { RouteDefinition } from "../infrastructure/http/route.types.js";

export function createAuthRouter(
    authController: AuthController,
): RouteDefinition[] {
    return [
        {
            method: "POST",
            path: "/login",
            handler: authController.login,
            authRequired: false,
        },
        {
            method: "POST",
            path: "/register",
            handler: authController.register,
            authRequired: false,
        },
    ];
}