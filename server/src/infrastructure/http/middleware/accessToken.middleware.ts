import type { IncomingMessage } from "node:http";

import { AppError } from "../../../shared/errors/AppError.js";

export type TokenVerifier = (token: string) => Promise<number | null>;

export interface AuthenticatedContext {
  userId: number;
}

export function createAccessTokenMiddleware(
  verifyToken: TokenVerifier,
) {
  return async (
    req: IncomingMessage,
  ): Promise<AuthenticatedContext> => {
    const authorization = req.headers.authorization; // Cho phép lấy giá trị Authorization Header.
    const match =
      typeof authorization === "string"
        ? /^Bearer\s+(\S+)$/i.exec(authorization.trim())
        : null;

    if (!match) {
      throw new AppError("A valid Bearer token is required", 401);
    }

    const userId = await verifyToken(match[1]);

    if (userId === null) {
      throw new AppError("Invalid or expired access token", 401);
    }

    return { userId };
  };
}