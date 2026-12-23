import type { LoginResult } from "./login.types.js";
import type { HttpResponse } from "../../../routes/types/route.type.js";

/**
 * TODO(Vy): CHƯA IMPLEMENT - Hiện tại hàm luôn throw. Cần viết tiếp phần thân
 * 
 * Được gọi bởi: login.route
 * Gọi: parseLoginBody -> login
 * 
 * * Đưa body cho schema xử lý, nhận về và đưa tiếp cho service
 * @param body nhận từ req
 * @returns HttpResponse kiểu LoginResult
 */
export async function loginController(
  body: unknown,
): Promise<HttpResponse<LoginResult>> {
  throw new Error("not implemented");
}
