import type { UserWithPasswordHash } from "./login.types.js";

/**
 * TODO(Nguyen): CHƯA IMPLEMENT - Hiện tại hàm luôn throw. Cần viết tiếp phần thân
 *
 * Được gọi bởi: login
 * Gọi: database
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
