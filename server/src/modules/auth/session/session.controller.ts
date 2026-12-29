import type { RouteDefinition } from "../../../routes/types/route.type.js";
import { verifyToken, revokeToken } from "./session.services.js";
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
      path: "/session/revoke",
      handler: (body) => revokeToken(body as { token: string }),
      authRequired: true,
    },
  ];
}
