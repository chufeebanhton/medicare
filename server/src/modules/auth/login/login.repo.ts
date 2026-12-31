import type { UserWithPasswordHash } from "./login.types.js";
import { Database } from "../../../infrastructure/database/db.js";
import { ApiError } from "../../../shared/responseHepler/index.js";

const database = new Database();

/**
 * Được gọi bởi: login
 * Gọi: database
 *
 * * Tìm 1 user theo phone hoặc email
 * @param identifier phone hoặc email người dùng nhập
 * @returns UserWithPasswordHash nếu tìm thấy, null nếu không
 */
export async function findByIdentifier(
  identifier: string,
): Promise<UserWithPasswordHash | null> {
  try {
    const [rows] = await database.withConnection<UserWithPasswordHash[]>(
      `
        SELECT id, full_name, role, password_hash
        FROM users
        WHERE phone = ? OR email = ?
        LIMIT 1
      `,
      [identifier, identifier],
    );

    return rows ?? null;
  } catch (error) {
    throw new ApiError("DB_QUERY_FAIL");
  }
}

