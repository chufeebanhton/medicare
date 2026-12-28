import type { LoginResult } from "./login.types.js";
import type { HttpResponse } from "../../../routes/types/route.type.js";
import { parseLoginBody } from "./login.schema.js";
import { login } from "./login.service.js";

/**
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
  const input = parseLoginBody(body);

  const loginResult = await login(input);

  const responseResult: HttpResponse<LoginResult> = {
    statusCode: 200,
    message: "Login Successfully",
    data: loginResult,
  };

  return responseResult;
}
