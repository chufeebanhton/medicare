import type { LoginBody, LoginResult } from "./login.types.js";

/**
 * TODO(Vy): CHƯA IMPLEMENT - Hiện tại hàm luôn throw. Cần viết tiếp phần thân
 *
 * Được gọi bởi: loginController
 * Gọi: findByIdentifier -> verifyPassword -> createSession
 * 
 * * Tìm user, kiểm tra password, tạo session. Sai thì throw INVALID_CREDENTIALS
 * @param input lấy từ controller kiểu LoginBody
 * @returns LoginResult
 */
export async function login(input: LoginBody): Promise<LoginResult> {
  throw new Error("not implemented");
}
