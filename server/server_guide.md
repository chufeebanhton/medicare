# Kiến trúc Layered Architecture + Modular Monolith

Server hiện tại dùng Node.js `node:http`, TypeScript, repository in-memory và kiến trúc modular monolith theo các layer: routes → controller → service → repository.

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
│   ├── app.ts                          # Khởi tạo ứng dụng
│   ├── main.ts                         # Mở HTTP Server
│   ├── infrastructure/
│   │   ├── http/
│   │   │   ├── bodyParser.ts           # Đọc JSON và giới hạn body
│   │   │   ├── dispatcher.ts           # Route matching và response
│   │   │   ├── middleware/
│   │   │   │   └── accessToken.middleware.ts # Kiểm tra Bearer header
│   │   │   └── route.types.ts          # Kiểu route và HTTP response
│   │   └── database/
│   │       ├── mockData.ts             # Dữ liệu khởi tạo cho Sprint 1
│   │       └── tokenAccess.ts          # Token repository dùng Map
│   │
│   ├── shared/
│   │   └── errors/
│   │       └── AppError.ts            # Lỗi nghiệp vụ kèm HTTP status
│   ├── modules/auth/
│   │   ├── auth.controller.ts         # Nhận body đã parse và trả response
│   │   ├── auth.service.ts            # Đăng ký, đăng nhập, password hashing
│   │   ├── auth.repository.ts         # Lưu account trong bộ nhớ
│   │   ├── accessToken.repository.ts  # Hợp đồng thao tác token
│   │   ├── auth.schema.ts             # Validation đầu vào bằng TypeScript thuần
│   │   ├── auth.types.ts              # Login, register và auth types
│   │   └── index.ts
│   └── routes/
│       ├── auth.router.ts             # Định nghĩa endpoint auth
│       └── index.ts                   # Đăng ký router theo prefix
├── tests/
│   ├── auth.service.test.ts           # Auth service
│   ├── tokenAccess.test.ts            # Token repository
│   └── accessToken.integration.test.ts # Login đến route được bảo vệ
├── package.json
├── tsconfig.json
└── vitest.config.ts
```

## Luồng xử lý HTTP

1. `main.ts` gọi `startServer()`.
2. `app.ts` seed account mẫu, cấu hình `InMemoryAccessTokenRepository`, tạo HTTP server và chuyển request cho dispatcher.
3. `dispatcher.ts` tìm route theo path và method.
4. Nếu route có `authRequired: true`, dispatcher gọi access-token middleware trước khi đọc body.
5. Middleware parse `Authorization: Bearer <token>` và gọi `AuthService`; service hash token rồi tra repository.
6. Nếu xác thực thành công, dispatcher hiện log `AuthenticatedContext`; context chưa được truyền vào handler.
7. Dispatcher đọc JSON body cho POST/PUT/PATCH nếu cần, gọi route handler và gửi response.

Body parser kiểm tra `application/json`, giới hạn body ở 1 MB và trả lỗi khi body không hợp lệ. Account mock được seed vào `AuthRepository` khi server khởi động.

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