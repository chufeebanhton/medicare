import type { Database } from "./db.js";
import { ApiError } from "../../shared/responseHepler/index.js";

export interface StoredUser {
    id: number;
}

export interface UserStorage {
    findById(userId: number): Promise<StoredUser | undefined>;
}

interface UserRow {
    id: number | string;
}

export function createUserStorage(
    database: Pick<Database, "query">,
): UserStorage {
    return {
        async findById(userId: number): Promise<StoredUser | undefined> {
            let rows: unknown;
            try {
                rows = await database.query<unknown>(
                    "SELECT id FROM users WHERE id = ? LIMIT 1",
                    [userId],
                );
            } catch {
                throw new ApiError("DB_QUERY_FAIL");
            }

            if (!Array.isArray(rows)) {
                throw new ApiError("DB_QUERY_FAIL");
            }

            const row = rows[0] as UserRow | undefined;
            if (!row) {
                return undefined;
            }

            const id = Number(row.id);
            if (!Number.isSafeInteger(id) || id <= 0) {
                throw new ApiError("DB_QUERY_FAIL");
            }

            return { id };
        },
    };
}
