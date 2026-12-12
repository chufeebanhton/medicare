import { AuthController } from "../modules/auth/auth.controller.js";
import type { RouteDefinition } from "../infrastructure/http/route.types.js";

export const authRouter: RouteDefinition[] = [
    {
        method: "POST",
        path: "/login",
        handler: AuthController.login,
        authRequired: false // đánh dấu bảo vệ
    },
    {
        method: "POST",
        path: "/register",
        handler: AuthController.register,
        authRequired: false
    },
];