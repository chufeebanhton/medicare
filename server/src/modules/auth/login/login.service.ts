import type {
  LoginBody,
  LoginResult,
  UserWithPasswordHash,
} from "./login.types.js";
import { findByIdentifier } from "./login.repo.js";
import { ApiError } from "../../../shared/responseHepler/index.js";
import { verifyPassword } from "./password.js";
import { createSession } from "../session/session.services.js";

/**
 * Được gọi bởi: loginController
 * Gọi: findByIdentifier -> verifyPassword -> createSession
 *
 * * Tìm user, kiểm tra password, tạo session. Sai thì throw INVALID_CREDENTIALS
 * @param input lấy từ controller kiểu LoginBody
 * @returns LoginResult
 */
export async function login(input: LoginBody): Promise<LoginResult> {
  const foundUser = await findByIdentifier(input.identifier);
  if (foundUser === null) {
    throw new ApiError("INVALID_CREDENTIALS");
  }

  const isCorrectPassword = await verifyPassword(
    input.password,
    foundUser.password_hash,
  );
  if (!isCorrectPassword) {
    throw new ApiError("INVALID_CREDENTIALS");
  }

  const token = await createSession(foundUser.id);

  const result: LoginResult = {
    token,
    user: {
      id: foundUser.id,
      full_name: foundUser.full_name,
      role: foundUser.role,
    },
  };

  return result;
}
