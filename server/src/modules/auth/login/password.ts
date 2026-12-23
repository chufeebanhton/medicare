/**
 * TODO(Vy): CHƯA IMPLEMENT - Hiện tại hàm luôn throw. Cần viết tiếp phần thân
 *
 * Được gọi bởi: login
 * Gọi: scrypt
 *
 * * So password người dùng nhập với hash đã lưu (saltHex:keyHex)
 * @param password input của người dùng nhập vào
 * @param stored value được lưu trong database
 * @returns true nếu khớp
 */
export async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  throw new Error("not implemented");
}
