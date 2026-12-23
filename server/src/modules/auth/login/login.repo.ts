import type { UserWithPasswordHash } from "./login.types.js";

/**
 * ? CHƯA IMPLEMENT: hiện tại hàm luôn throw. Cần viết tiếp phần thân
 *
 * * Tìm 1 user theo phone hoặc email
 * @param identifier phone hoặc email người dùng nhập
 * @returns UserWithPasswordHash nếu tìm thấy, null nếu không
 */
export async function findByIdentifier(
  identifier: string,
): Promise<UserWithPasswordHash | null> {
  throw new Error("not implemented");
}
