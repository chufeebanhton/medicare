import type { LoginBody } from "./login.types.js";

/**
 * TODO(Vy): CHƯA IMPLEMENT - Hiện tại hàm luôn throw. Cần viết tiếp phần thân
 *
 * Được gọi bởi: loginController
 * Gọi: Không
 *
 * * Lấy unknown body để validate, và transform về string nếu hợp lệ
 * @param body kiểu unknown. Cần validate, và transform để lấy LoginBody
 * @returns LoginBody. Không hợp lệ thì throw INVALID_REQUEST
 */
export function parseLoginBody(body: unknown): LoginBody {
  throw new Error("not implemented");
}
