# Infrastructure

`infrastructure/` chứa adapter và chi tiết kỹ thuật kết nối ứng dụng với HTTP hoặc nơi lưu dữ liệu. Quy tắc auth nằm trong module `auth`; vòng đời access token nằm trong `modules/accessToken/`. Dispatcher không tự kiểm tra mật khẩu hay truy cập Map token.

## Cấu trúc hiện tại

```text
infrastructure/
├── http/
│   ├── bodyParser.ts
│   ├── dispatcher.ts
│   ├── route.types.ts
│   └── middleware/
│       └── accessToken.middleware.ts
└── adapters/
    ├── data/
    │   └── mock.data.ts
    └── state/
        ├── auth.state.ts
        └── accessToken.state.ts
```

## HTTP

- `dispatcher.ts` chuẩn hóa URL, tìm route theo path và method, chạy middleware nếu route có `authRequired`, đọc body nếu cần, gọi handler và gửi response.
- `bodyParser.ts` parse JSON cho request có body, giới hạn body ở 1 MB và ném `BodyParserError` khi request không hợp lệ.
- `middleware/accessToken.middleware.ts` đọc `Authorization: Bearer <token>`, gọi verifier được truyền vào và trả `userId` hoặc ném lỗi `401`.
- `route.types.ts` định nghĩa route, handler và HTTP response.

Middleware được gọi sau khi route và method đã khớp, trước khi dispatcher đọc body. Lỗi `AppError` và `BodyParserError` được dispatcher chuyển thành JSON response; lỗi không dự kiến được log và trả `500`.

Hiện dispatcher xác thực token nhưng chỉ log `AuthenticatedContext`; `RouteHandler` chưa nhận context này.

## Quy ước data, state và repository

- `*.repository.ts` trong module là contract cho service; adapter không nằm trong module nghiệp vụ.
- `adapters/data/*.data.ts` chứa dữ liệu khởi tạo/seed. `mock.data.ts` hiện cung cấp account mẫu; có thể dùng làm nguồn seed khi triển khai DB.
- `adapters/state/*.state.ts` chứa adapter implement repository contract và state runtime trong RAM. `auth.state.ts` giữ account trong mảng; `accessToken.state.ts` giữ token trong `Map`.
- `app.ts` là composition root: `createApp()` nhận repository contracts, tạo service/controller/router/dispatcher theo từng application instance; `startServer()` chọn adapter in-memory và mở HTTP server.

`AccessTokenService` sở hữu phát hành, hash, xác thực và thu hồi token. Adapter chỉ lưu và tra record; thay Map bằng SQL sau này không cần chuyển nghiệp vụ token sang infrastructure.

Hiện chưa có SQL. Các adapter trong `adapters/state/` là **nguồn lưu chính trong Sprint 1**, không phải cache trước database; dữ liệu bị mất khi server restart.

### Khi thêm SQL adapter

- Đặt phần cài đặt repository SQL trong `adapters/` (có thể tổ chức riêng dưới `adapters/sql/`).
- Các câu query SQL nằm trong các method của SQL adapter tương ứng; adapter chuyển đổi dữ liệu từ DB sang kiểu domain theo repository contract.
- Không đặt query trong service, controller, hoặc file `*.repository.ts`; repository file chỉ định nghĩa contract.
- `app.ts` chọn và cấu hình adapter đang dùng. Khi DB trở thành nguồn chính, chỉ đổi adapter được cấu hình; không xem adapter RAM là cache nếu chưa thiết kế đồng bộ dữ liệu, hết hạn và thu hồi giữa các server instance.

## Luồng request được bảo vệ

```text
app.ts → dispatcher → chọn route/method
       → access-token middleware → AccessTokenService → AccessTokenRepository
       → body parser (nếu cần) → handler → JSON response
```

Route public bỏ qua middleware. Hiện login/register public và health check được bảo vệ. Dispatcher không chứa token store hay logic vòng đời token.
