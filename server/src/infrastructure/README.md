# Infrastructure

`infrastructure/` chứa adapter và chi tiết kỹ thuật kết nối ứng dụng với HTTP hoặc nơi lưu dữ liệu. Quy tắc nghiệp vụ auth nằm trong module `auth`; dispatcher không tự kiểm tra mật khẩu hay truy cập Map token.

## Cấu trúc hiện tại

```text
infrastructure/
├── http/
│   ├── bodyParser.ts
│   ├── dispatcher.ts
│   ├── route.types.ts
│   └── middleware/
│       └── accessToken.middleware.ts
└── database/
    ├── mockData.ts
    └── tokenAccess.ts
```

## HTTP

- `dispatcher.ts` chuẩn hóa URL, tìm route theo path và method, chạy middleware nếu route có `authRequired`, đọc body nếu cần, gọi handler và gửi response.
- `bodyParser.ts` parse JSON cho request có body, giới hạn body ở 1 MB và ném `BodyParserError` khi request không hợp lệ.
- `middleware/accessToken.middleware.ts` đọc `Authorization: Bearer <token>`, gọi verifier được truyền vào và trả `userId` hoặc ném lỗi `401`.
- `route.types.ts` định nghĩa route, handler và HTTP response.

Middleware được gọi sau khi route và method đã khớp, trước khi dispatcher đọc body. Lỗi `AppError` và `BodyParserError` được dispatcher chuyển thành JSON response; lỗi không dự kiến được log và trả `500`.

Hiện dispatcher xác thực token nhưng chỉ log `AuthenticatedContext`; `RouteHandler` chưa nhận context này.

## Database và token store

- `database/mockData.ts` chứa account mẫu. `app.ts` seed dữ liệu này vào `AuthRepository` khi server khởi động.
- `database/tokenAccess.ts` implement hợp đồng `AccessTokenRepository` bằng `Map`. Map lưu hash SHA-256 của token, `userId` và `expiresAt`; token hết hạn sau 24 giờ, hết hạn khi tra cứu thì bị xóa.
- `app.ts` tạo `InMemoryAccessTokenRepository` và cấu hình nó cho `AuthService`.

Hiện chưa có SQL. Map đang là **nguồn lưu token chính**, không phải cache trước database. Token bị mất khi server restart. Khi có SQL, có thể thay adapter bằng SQL; nếu muốn dùng Map để giảm truy vấn DB thì cần thiết kế cache và đồng bộ thu hồi/hết hạn giữa các server instance.

## Luồng request được bảo vệ

```text
app.ts → dispatcher → chọn route/method
       → access-token middleware → AuthService → AccessTokenRepository
       → body parser (nếu cần) → handler → JSON response
```

Route public bỏ qua middleware. Dispatcher không nên chứa token store hay logic kiểm tra token.
