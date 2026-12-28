import type { LoginBody } from "./login.types.js";
import { ApiError } from "../../../shared/responseHepler/index.js";

/**
 * Được gọi bởi: loginController
 * Gọi: Không
 *
 * * Lấy unknown body để validate, và transform về string nếu hợp lệ
 * @param body kiểu unknown. Cần validate, và transform để lấy LoginBody
 * @returns LoginBody. Không hợp lệ thì throw INVALID_REQUEST
 */
export function parseLoginBody(body: unknown): LoginBody {
  if (body === null) {
    throw new ApiError("INVALID_REQUEST");
  }
  if (typeof body !== "object") {
    throw new ApiError("INVALID_REQUEST");
  }
  const identifier = "identifier" in body ? body.identifier : undefined;
  const password = "password" in body ? body.password : undefined;
  if (!identifier || !password) {
    throw new ApiError("INVALID_REQUEST");
  }
  if (typeof identifier !== "string" || typeof password !== "string") {
    throw new ApiError("INVALID_REQUEST");
  }

  const trimIdentifier = identifier.trim();
  const trimPassword = password.trim();
  if (trimIdentifier === "" || trimPassword === "") {
    throw new ApiError("INVALID_CREDENTIALS");
  }

  const parsedBody: LoginBody = {
    identifier: trimIdentifier,
    password: password,
  };

  return parsedBody;
}
