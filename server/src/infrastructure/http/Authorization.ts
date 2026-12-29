import type { IncomingMessage } from "node:http";
import type { Database } from "../database/db.js";
import { createUserStorage } from "../database/user.storage.js";
import type { AuthContext } from "../../routes/types/route.type.js";
import { ApiError } from "../../shared/responseHepler/index.js";
import { createHash } from "node:crypto";

interface SessionRow {
  userId: number | string;
  expired: number | string | boolean;
  revoked: number | string | boolean;
}

export type AuthorizationHandler = (
  req: IncomingMessage,
) => Promise<AuthContext>;

export function createAuthorization(
  database: Pick<Database, "query">,
): AuthorizationHandler {
  const userStorage = createUserStorage(database);

  return async function verifySessionCookie(
    req: IncomingMessage,
  ): Promise<AuthContext> {
    const cookie = req.headers.cookie;

    if (!cookie) {
      throw new ApiError("UNAUTHORIZED_HEADER");
    }

    const parts: string[] = cookie.split(";");
    let sessionCookie: string = "";
    for (const p of parts) {
      const trimP = p.trim();
      if (trimP.startsWith("session=")) {
        sessionCookie = trimP.replace("session=", "");
      }
    }

    if (sessionCookie === "") {
      throw new ApiError("UNAUTHORIZED_HEADER");
    }
    if (sessionCookie.length !== 64) {
      throw new ApiError("UNAUTHORIZED_HEADER");
    }

    const tokenHash = createHash("sha256").update(sessionCookie).digest("hex");

    let rows: unknown;
    try {
      rows = await database.query<unknown>(
        `
        SELECT  user_id AS userId,
                (expires_at <= CURRENT_TIMESTAMP) AS expired,
                (revoked_at IS NOT NULL) AS revoked
        FROM sessions
        WHERE id = ?
        LIMIT 1
        `,
        [tokenHash],
      );
    } catch (error) {
      console.error(error);
      throw new ApiError("DB_QUERY_FAIL");
    }

    if (!Array.isArray(rows)) {
      throw new ApiError("DB_QUERY_FAIL");
    }

    const session = rows[0] as SessionRow | undefined;
    if (!session) {
      throw new ApiError("INVALID_TOKEN");
    }
    if (isTrue(session.expired)) {
      throw new ApiError("TOKEN_EXPIRED");
    }
    if (isTrue(session.revoked)) {
      throw new ApiError("UNAUTHORIZED");
    }
    if (!isFalse(session.expired) || !isFalse(session.revoked)) {
      throw new ApiError("DB_QUERY_FAIL");
    }

    const userId = Number(session.userId);
    if (!Number.isSafeInteger(userId) || userId <= 0) {
      throw new ApiError("DB_QUERY_FAIL");
    }

    let user;
    try {
      user = await userStorage.findById(userId);
    } catch (error) {
      console.error(error);
      throw new ApiError("DB_QUERY_FAIL");
    }
    if (!user) {
      throw new ApiError("UNAUTHORIZED_USER");
    }

    const result: AuthContext = {
      userId,
      sessionId: tokenHash,
      tokenId: tokenHash,
    };

    return result;
  };
}

function isTrue(value: unknown): boolean {
  return value === true || value === 1 || value === "1" || value === 1n;
}

function isFalse(value: unknown): boolean {
  return value === false || value === 0 || value === "0" || value === 0n;
}
