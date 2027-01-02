import { Database } from "../../../infrastructure/database/db.js";
import { ApiError } from "../../../shared/responseHepler/index.js";

const database = new Database();

export async function findMyPhoneById(
  userId: number,
  db: Pick<Database, "query"> = database,
): Promise<unknown> {
  try {
    const rows = await db.query<unknown[]>(
      `
        SELECT full_name AS fullName, phone, email,
               DATE_FORMAT(dob, '%Y-%m-%d') AS dob, gender, role
        FROM users
        WHERE id = ?
        LIMIT 1
      `,
      [userId],
    );

    return rows[0];
  } catch (error) {
    console.error(error);
    throw new ApiError("DB_QUERY_FAIL");
  }
}