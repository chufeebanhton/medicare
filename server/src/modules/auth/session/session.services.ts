import { IncomingMessage } from "http";
import { createHash, randomBytes } from "node:crypto";
import { Database } from "../../../infrastructure/database/db.js";

import type { HttpResponse } from "../../../routes/types/route.type.js";
import { ApiError } from "../../../shared/responseHepler/index.js";

interface Session {
  status: string;
  data: string | object | unknown;
}

const database = new Database();

export async function verifyToken(body: {
  token: string;
}): Promise<HttpResponse<Session>> {
  try {
    const rows = (await database.query(
      `
            SELECT user_id
                FROM sessions
                WHERE id = ?
                AND expires_at > CURRENT_TIMESTAMP
                AND revoked_at IS NULL
            LIMIT 1;
            ;
            `,
      [body.token],
    )) as Array<{ user_id: string }>;

    if (rows.length === 0) {
      throw new ApiError("UNAUTHORIZED");
    }

    return {
      statusCode: 200,
      message: "Session verify",
      data: {
        status: "ok",
        data: {
          userId: rows[0].user_id,
        },
      },
    };
  } catch (error) {
    console.error("Database error:", error);
    throw error instanceof Error ? error : new Error(String(error));
  }
}

export async function createToken(body: {
  userId: string;
}): Promise<HttpResponse<Session>> {
  if (!body.userId) throw new ApiError("BAD_REQUEST");

  const userId = body.userId;
  const token = randomBytes(64).toString("hex");
  const tokenHash = createHash("sha256").update(token).digest("hex");

  const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // Thời hạn 15'

  try {
    await database.withConnection(
      `INSERT INTO sessions (
                id,
                user_id,
                expires_at
            ) VALUES (?, ?, ?)`,
      [tokenHash, userId, expiresAt],
    );
    return {
      statusCode: 200,
      message: "Token created",
      data: {
        status: "ok",
        data: { token: tokenHash },
      },
    };
  } catch (error) {
    console.error("Database error:", error);
    throw error instanceof Error ? error : new Error(String(error));
  }
}

/**
 * Được gọi bởi: login
 * Gọi: database
 *
 * * Tạo 1 session bằng cách INSERT INTO sessions
 * @param userId kiểu number của user chuẩn bị cấp session
 * @returns session token kiểu string
 *
 * ! Hàm này sẽ thay thế createToken ở phía trên vì hàm đó đang public nên ai cũng có thể gọi được
 * ! Lưu SHA-256(token) vào DB, trả token gốc. Khi đó Authorization.ts, verify và revoke cũng phải hash token nhận vào trước khi tìm
 *
 */
export async function createSession(userId: number): Promise<string> {
  const token = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(token).digest("hex");

  // Thời hạn 7 ngày
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  try {
    await database.withConnection(
      `
      INSERT INTO sessions (id, user_id, expires_at)
      VALUES (?, ?, ?)
      `,
      [tokenHash, userId, expiresAt],
    );

    return token;
  } catch (error) {
    console.error("Database error:", error);
    throw error instanceof Error ? error : new Error(String(error));
  }
}

export async function revokeToken(body: {
  token: string;
}): Promise<HttpResponse<Session>> {
  try {
    const result: { affectedRows: number } = await database.withConnection(
      `UPDATE sessions
            SET revoked_at = CURRENT_TIMESTAMP
            WHERE id = ?
            AND revoked_at IS NULL`,
      [body.token],
    );

    if (!result.affectedRows || result.affectedRows > 1) {
      throw new ApiError("BAD_REQUEST");
    }
    return {
      statusCode: 401,
      message: "Token revoked",
      data: {
        status: "revoked",
        data: "Access token has been revoked.",
      },
    };
  } catch (error) {
    console.error("Database error:", error);
    throw error instanceof Error ? error : new Error(String(error));
  }
}
