import { scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { ApiError } from "../../../shared/responseHepler/index.js";

const scryptAsync = promisify(scrypt);

/**
 * Được gọi bởi: login
 * Gọi: scrypt
 *
 * * So password người dùng nhập với hash đã lưu (saltHex:keyHex)
 * @param password input của người dùng nhập vào
 * @param stored value được lưu trong database
 * @returns true nếu khớp
 */
export async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  const [salt, key] = stored.split(":");
  if (!salt || !key) {
    return false;
  }

  const newKey = (await scryptAsync(password, salt, 64)) as Buffer;

  const bytes = Buffer.from(key, "hex");
  if (bytes.byteLength !== 64) {
    throw new ApiError("DB_QUERY_FAIL");
  }

  const isCorrectPassword = timingSafeEqual(newKey, bytes);

  return isCorrectPassword;
}
