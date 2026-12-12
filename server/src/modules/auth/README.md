# Auth

Module `auth/` xử lý đăng ký, đăng nhập và xác thực thông tin account. Vòng đời access token được quản lý riêng trong [`modules/accessToken/`](../accessToken/).

## Luồng đăng nhập

1. `AuthController.login` nhận body, gọi `parseLoginInput` để xác thực dữ liệu.
2. `AuthService.login` trim và chuyển email thành chữ thường, tìm account qua `AuthRepository` rồi kiểm tra password.
3. Nếu đúng, `AuthService` gọi `AccessTokenService.issue(userId)` để phát hành token.
4. Controller trả token thô trong `data.accessToken` để client gửi ở request sau.
5. Nếu password sai với email tồn tại, `AuthService` yêu cầu `AccessTokenService` thu hồi token của account đó rồi trả lỗi `401`. Nếu email không tồn tại thì không có account để thu hồi.

Register chuẩn hóa email tương tự, trả lỗi `409` nếu email đã tồn tại và hiện không cấp token.

## Ranh giới với module access token

`AuthService` chỉ quyết định **khi nào** cần phát hành hoặc thu hồi token; việc tạo token, hash, hạn dùng và xác thực thuộc [`AccessTokenService`](../accessToken/accessToken.service.ts). Hợp đồng nằm trong [`accessToken.repository.ts`](../accessToken/accessToken.repository.ts), còn adapter Map là [`InMemoryAccessTokenRepository`](../../infrastructure/adapters/state/accessToken.state.ts).

Account persistence cũng được tách qua [`AuthRepository`](./auth.repository.ts); adapter in-memory hiện tại là [`InMemoryAuthRepository`](../../infrastructure/adapters/state/auth.state.ts). Dữ liệu account mẫu nằm trong [`mock.data.ts`](../../infrastructure/adapters/data/mock.data.ts).

Repository files chỉ định nghĩa contract cho service. Khi thêm SQL, query sẽ nằm trong SQL adapter dưới `infrastructure/adapters/`, không nằm trong `AuthService` hay repository contract. Hành vi contract được mô tả trong [repository-contracts.md](../../../docs/02_Architecture_and_Contracts/repository-contracts.md).

## Token và middleware

- Token có hiệu lực 24 giờ từ lúc login thành công; không tự gia hạn, không có refresh token.
- Server lưu hash token; token thô chỉ được trả cho client.
- Client gửi `Authorization: Bearer <data.accessToken>`.
- [`accessToken.middleware.ts`](../../infrastructure/http/middleware/accessToken.middleware.ts) parse header rồi gọi verifier qua `AccessTokenService`.
- Login/register là public. `GET /api/v1/health/check` hiện bật `authRequired: true` để kiểm tra middleware.

## Giới hạn và bước tiếp theo

- Token có tiền tố `test-token-` và chỉ là token thử nghiệm; không dùng như cơ chế bảo mật production.
- In-memory adapter là nguồn lưu account và token hiện tại, chưa phải cache trước SQL. Restart server làm mất dữ liệu.
- Dispatcher xác thực xong hiện chỉ log `AuthenticatedContext`; chưa truyền `userId` cho route handler.
- Chưa có endpoint `GET /api/v1/auth/me`.
- Các test liên quan nằm trong `tests/auth.service.test.ts`, `tests/accessToken.service.test.ts`, `tests/accessToken.middleware.test.ts`, `tests/tokenAccess.test.ts` và `tests/accessToken.integration.test.ts`.
