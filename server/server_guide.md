# Kiến trúc Layered Architecture + Modular Monolith

Server hiện tại dùng Node.js `node:http`, TypeScript, repository in-memory và kiến trúc modular monolith. `app.ts` là composition root, nối các layer theo dependency injection tường minh, không dùng DI library.

## Khởi chạy và kiểm tra

```bash
cd server
npm run watch
npm run typecheck
npm test
npm run test:server
```

Server lắng nghe tại `http://localhost:3000`.

### Cấu trúc thư mục

```
server/
├── src/
│   ├── app.ts                          # Composition root và khởi tạo HTTP server
│   ├── main.ts                         # Mở HTTP Server
│   ├── infrastructure/
│   │   ├── http/
│   │   │   ├── bodyParser.ts           # Đọc JSON và giới hạn body
│   │   │   ├── dispatcher.ts           # Factory nhận routes và token verifier
│   │   │   ├── middleware/
│   │   │   │   └── accessToken.middleware.ts # Kiểm tra Bearer header
│   │   │   └── route.types.ts          # Kiểu route và HTTP response
│   │   └── adapters/
│   │       ├── data/
│   │       │   └── mock.data.ts        # Account mẫu
│   │       └── state/
│   │           ├── auth.state.ts       # Account adapter dùng RAM
│   │           └── accessToken.state.ts # Token adapter dùng Map
│   │
│   ├── shared/
│   │   └── errors/
│   │       └── AppError.ts            # Lỗi nghiệp vụ kèm HTTP status
│   ├── modules/auth/
│   │   ├── auth.controller.ts         # Nhận body đã parse và trả response
│   │   ├── auth.service.ts            # Đăng ký, đăng nhập, password hashing
│   │   ├── auth.repository.ts         # Contract account
│   │   ├── auth.schema.ts             # Validation đầu vào bằng TypeScript thuần
│   │   ├── auth.types.ts              # Login, register và auth types
│   │   └── index.ts
│   ├── modules/accessToken/
│   │   ├── accessToken.service.ts     # Phát hành, hash, xác thực, thu hồi token
│   │   └── accessToken.repository.ts  # Contract token
│   └── routes/
│       ├── auth.router.ts             # Factory nhận AuthController
│       └── index.ts                   # Tạo route groups theo prefix
├── tests/
│   ├── auth.service.test.ts           # Auth service
│   ├── accessToken.service.test.ts    # Token service
│   ├── accessToken.middleware.test.ts # Bearer middleware
│   ├── tokenAccess.test.ts            # Token repository
│   └── accessToken.integration.test.ts # DI wiring và HTTP flow
├── package.json
├── tsconfig.json
└── vitest.config.ts
```

## Luồng xử lý HTTP

1. `main.ts` gọi `startServer()`.
2. `startServer()` chọn adapter in-memory rồi gọi `createApp()` để dựng request handler.
3. `createApp()` khởi tạo service, controller, route groups và dispatcher bằng constructor/function injection.
4. `dispatcher.ts` tìm route theo path và method.
5. Nếu route có `authRequired: true`, dispatcher gọi access-token middleware trước khi đọc body.
6. Middleware parse `Authorization: Bearer <token>` rồi gọi verifier được inject từ `AccessTokenService`; service hash token và tra `AccessTokenRepository`.
7. Nếu xác thực thành công, dispatcher hiện log `AuthenticatedContext`; context chưa được truyền vào handler.
8. Dispatcher đọc JSON body cho POST/PUT/PATCH nếu cần, gọi route handler và gửi response.

Body parser kiểm tra `application/json`, giới hạn body ở 1 MB và trả lỗi khi body không hợp lệ. Account mock được seed vào `AuthRepository` khi server khởi động.

## Dependency injection

```text
startServer()
└── createApp({ AuthRepository, AccessTokenRepository })
    ├── AccessTokenService(AccessTokenRepository)
    ├── AuthService(AuthRepository, AccessTokenService)
    ├── AuthController(AuthService)
    ├── registerRouters(AuthController)
    └── createDispatcher(RouteGroups, AccessTokenService.verify)
```

Services và dispatcher không giữ dependency trong biến static/global. Mỗi lần gọi `createApp()` tạo một graph riêng, thuận tiện để thay adapter trong test hoặc khi bổ sung SQL.

## Auth API

Prefix: `/api/v1/auth`

| Method | Endpoint | Mô tả |
| --- | --- | --- |
| `POST` | `/register` | Tạo tài khoản mới |
| `POST` | `/login` | Kiểm tra email/password và trả access token thử nghiệm |

Health check:

| Method | Endpoint | Bảo vệ |
| --- | --- | --- |
| `GET` | `/api/v1/health/check` | Có, yêu cầu Bearer token |

### Quy tắc hiện tại

- Email được trim và chuyển thành lowercase.
- Password được hash bằng `node:crypto/scrypt` với salt ngẫu nhiên.
- Login trả token thử nghiệm có tiền tố `test-token-` và hậu tố ngẫu nhiên.
- Server lưu SHA-256 hash của token trong `Map`, cùng `userId` và hạn 24 giờ; token thô được trả cho client.
- Một account có thể có nhiều token đang hoạt động. Login sai password với email tồn tại sẽ thu hồi token của account đó.
- Client gọi route protected với `Authorization: Bearer <data.accessToken>`.
- Map hiện là nguồn lưu token chính, không phải cache trước SQL. Token và account in-memory mất khi server restart.
- Chưa có kết nối MySQL; token `test-token-...` chỉ dùng thử, không phải cơ chế bảo mật production.

Client → Dispatcher → BodyParser → AuthController
       → AuthSchema → AuthService → AuthRepository
                                  → AccessTokenService → AccessTokenRepository
       ← response chứa accessToken thô