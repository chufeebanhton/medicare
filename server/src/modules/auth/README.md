# Auth

Module `auth/` xử lý đăng ký, đăng nhập và xác thực access token thử nghiệm. Module chứa nghiệp vụ; việc đọc HTTP header nằm trong middleware, còn lưu account/token nằm sau repository.

## Luồng đăng nhập

1. `AuthController.login` nhận body, gọi `parseLoginInput` để xác thực dữ liệu.
2. `AuthService.login` tìm account và kiểm tra password.
3. Nếu đúng, service tạo token thử nghiệm dạng `test-token-<chuỗi-ngẫu-nhiên>`, tính SHA-256 hash rồi lưu hash, user ID và hạn dùng vào `AccessTokenRepository`.
4. Controller trả token thô trong `data.accessToken` để client gửi ở request sau.
5. Nếu password sai với email tồn tại, service thu hồi token của account đó rồi trả lỗi `401`. Nếu email không tồn tại thì không có account để thu hồi.

Register hiện không cấp token.

## Repository

`accessToken.repository.ts` định nghĩa hợp đồng:

- `store(tokenHash, userId, expiresAt)`
- `findUserId(tokenHash)`
- `revokeByUserId(userId)`

Adapter hiện tại là [`InMemoryAccessTokenRepository`](../../infrastructure/database/tokenAccess.ts), được cấu hình trong [`app.ts`](../../app.ts). Nó dùng `Map`, tự xóa token hết hạn khi tra cứu và cho phép nhiều token đang hoạt động trên cùng một account.

## Token và middleware

- Token có hiệu lực 24 giờ từ lúc login thành công; không tự gia hạn, không có refresh token.
- Server lưu hash token; token thô chỉ được trả cho client.
- Client gửi `Authorization: Bearer <data.accessToken>`.
- [`accessToken.middleware.ts`](../../infrastructure/http/middleware/accessToken.middleware.ts) parse header rồi gọi verifier qua `AuthService`.
- Login/register là public. Hiện `GET /api/v1/health/check` được đánh dấu `authRequired: true` để kiểm tra middleware.

## Giới hạn và bước tiếp theo

- Token có tiền tố `test-token-` và chỉ là token thử nghiệm; không dùng như cơ chế bảo mật production.
- Map là nguồn lưu token hiện tại, chưa phải cache trước SQL. Restart server làm mất token.
- Dispatcher xác thực xong hiện chỉ log `AuthenticatedContext`; chưa truyền `userId` cho route handler.
- Chưa có endpoint `GET /api/v1/auth/me`.
- Các test liên quan nằm trong `tests/auth.service.test.ts`, `tests/tokenAccess.test.ts` và `tests/accessToken.integration.test.ts`.
