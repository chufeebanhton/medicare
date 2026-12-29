import type { IncomingMessage } from "node:http";
import type { Database } from "../database/db.js";
import { createUserStorage } from "../database/user.storage.js";
import type { AuthContext } from "../../routes/types/route.type.js";
import { ApiError } from "../../shared/responseHepler/index.js";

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

    return async function verifyAccessToken(req: IncomingMessage): Promise<AuthContext> {
        // Header sai hoặc thiếu token bị từ chối trước khi thực hiện truy vấn DB.
        const authorization = req.headers.authorization;
        const user_id = req.headers.user_id;
        const match = authorization
            ? /^Bearer\s+(\S+)$/i.exec(authorization)
            : undefined;
        if (!match) {
            throw new ApiError("UNAUTHORIZED_HEADER");
        }

        // user_id nhận từ header chỉ là claim của client; kiểm tra định dạng trước khi so DB.
        if (typeof user_id !== "string" || !/^\d+$/.test(user_id)) {
            throw new ApiError("UNAUTHORIZED_HEADER");
        }
        const requestedUserId = Number(user_id);
        if (!Number.isSafeInteger(requestedUserId) || requestedUserId <= 0) {
            throw new ApiError("UNAUTHORIZED_HEADER");
        }

        // Session service phát hành token opaque; giá trị token chính là sessions.id.
        const token = match[1];
        let rows: unknown;
        try {
            rows = await database.query<unknown>(
                `SELECT user_id AS userId,
                        (expires_at <= CURRENT_TIMESTAMP) AS expired,
                        (revoked_at IS NOT NULL) AS revoked
                 FROM sessions
                 WHERE id = ?
                 LIMIT 1`,
                [token],
            );
        } catch {
            throw new ApiError("DB_QUERY_FAIL");
        }

        if (!Array.isArray(rows)) {
            throw new ApiError("DB_QUERY_FAIL");
        }

        const session = rows[0] as SessionRow | undefined;
        if (!session) {
            throw new ApiError("UNAUTHORIZED");
        }

        const userId = Number(session.userId);
        if (!Number.isSafeInteger(userId) || userId <= 0) {
            throw new ApiError("DB_QUERY_FAIL");
        }
        if (requestedUserId !== userId) {
            throw new ApiError("UNAUTHORIZED_USER");
        }

        if (isTrue(session.revoked)) {
            throw new ApiError("UNAUTHORIZED");
        }
        if (isTrue(session.expired)) {
            throw new ApiError("TOKEN_EXPIRED");
        }
        if (!isFalse(session.revoked) || !isFalse(session.expired)) {
            // Không để trạng thái DB lạ bị hiểu thành session còn hiệu lực.
            throw new ApiError("DB_QUERY_FAIL");
        }

        // Session được chấp nhận chỉ khi user_id còn tồn tại trong user storage.
        let user;
        try {
            user = await userStorage.findById(userId);
        } catch {
            throw new ApiError("DB_QUERY_FAIL");
        }
        if (!user) {
            throw new ApiError("UNAUTHORIZED_USER");
        }

        return {
            userId: user.id,
            sessionId: token,
            tokenId: token,
        };
    };
}

function isTrue(value: unknown): boolean {
    return value === true || value === 1 || value === "1";
}

function isFalse(value: unknown): boolean {
    return value === false || value === 0 || value === "0";
}
