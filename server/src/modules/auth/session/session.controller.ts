import type { RouteDefinition } from "../../../routes/types/route.type.js";
import { verifyToken, createToken, revokeToken } from "./session.services.js";
export function createSessionRouter(): RouteDefinition[] {
    return [
        {
            method: "POST",
            path: "/session/verify",
            handler: (body, req, params, authContext) =>
                verifyToken(body as { token: string }),
            authRequired: false,
        },
        {
            method: "POST",
            path: "/session/create",
            handler: (body) =>
                createToken(body as { userId: string }),
            authRequired: false
        },
        {
            method: "POST",
            path: "/session/revoke",
            handler: (body) =>
                revokeToken(body as { token: string }),
            authRequired: true
        }
    ];
}
