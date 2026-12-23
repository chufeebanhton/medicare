import type { LoginBody } from "./login.types.js";

/**
 * ? CHƯA IMPLEMENT: hiện tại hàm luôn throw. Cần viết tiếp phần thân
 *
 * * Lấy unknown body để validate, và transform về string nếu hợp lệ
 * @param body kiểu unknown. Cần validate, và transform để lấy LoginBody
 * @returns LoginBody
 */
export function parseLoginBody(body: unknown): LoginBody {
  throw new Error("not implemented");
}
