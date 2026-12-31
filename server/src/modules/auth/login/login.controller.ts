import type { LoginUser } from "./login.types.js";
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
): Promise<HttpResponse<LoginUser>> {
  const input = parseLoginBody(body);

  const loginResult = await login(input);
  const user = loginResult.user;
  const cookie: string[] = [
    `session=${loginResult.token}; HttpOnly; SameSite=Lax; Path=/api; Max-Age=604800`,
    "logged_in=1; SameSite=Lax; Path=/; Max-Age=604800",
  ];
  const responseResult: HttpResponse<LoginUser> = {
    statusCode: 200,
    message: "Login Successfully",
    data: user,
    header: {
      "Set-Cookie": cookie,
    },
  };

  return responseResult;
}
