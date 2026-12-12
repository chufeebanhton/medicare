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
│   │   │   └── route.types.ts          # Kiểu route và HTTP response
│   │   └── database/
│   │       └── mockData.ts             # Dữ liệu khởi tạo cho Sprint 1
│   │
│   ├── shared/
│   │   └── errors/
│   │       └── AppError.ts            # Lỗi nghiệp vụ kèm HTTP status
│   ├── modules/auth/
│   │   ├── auth.controller.ts         # Nhận body đã parse và trả response
│   │   ├── auth.service.ts            # Đăng ký, đăng nhập, password hashing
│   │   ├── auth.repository.ts         # Lưu account trong bộ nhớ
│   │   ├── auth.schema.ts             # Validation đầu vào bằng TypeScript thuần
│   │   ├── auth.types.ts              # Login, register và auth types
│   │   └── index.ts
│   └── routes/
│       ├── auth.router.ts             # Định nghĩa endpoint auth
│       └── index.ts                   # Đăng ký router theo prefix
├── tests/
│   └── auth.service.test.ts           # Test auth in-memory
├── package.json
├── tsconfig.json
└── vitest.config.ts
```

## Luồng xử lý HTTP

1. `main.ts` gọi `startServer()`.
2. `app.ts` tạo HTTP server và chuyển request sang `dispatchRequest()`.
3. `dispatcher.ts` lấy method và pathname, tìm route, đọc JSON body cho POST/PUT/PATCH.
4. `bodyParser.ts` kiểm tra `application/json`, giới hạn body tối đa 1 MB và parse JSON.
5. Route gọi controller tương ứng.
6. Controller kiểm tra input bằng schema và gọi service.
7. Service xử lý nghiệp vụ và repository lưu dữ liệu.
8. Dispatcher gửi JSON response về client.

Mock data được seed vào `AuthRepository` ngay khi `startServer()` khởi động. Repository vẫn giữ dữ liệu trong bộ nhớ; tài khoản đăng ký mới tồn tại đến khi server restart.

## Auth API

Prefix: `/api/v1/auth`

| Method | Endpoint | Mô tả |
| --- | --- | --- |
| `POST` | `/register` | Tạo tài khoản mới |
| `POST` | `/login` | Kiểm tra email và password |

### Quy tắc hiện tại

- Email được trim và chuyển thành lowercase.
- Password được hash bằng `node:crypto/scrypt` với salt ngẫu nhiên.
- Repository chỉ lưu trong bộ nhớ khi server đang chạy.
- `accessToken` chưa được cấp; giá trị hiện tại là `null`.
- Đây là implementation Sprint 1 và chưa kết nối MySQL.