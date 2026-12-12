# Infrastructure

Thư mục `infrastructure/` chứa các chi tiết kết nối ứng dụng với môi trường bên ngoài, hiện gồm HTTP và nguồn dữ liệu mock. Đây là phần kỹ thuật của ứng dụng; quy tắc nghiệp vụ thuộc các module.

## Cấu trúc hiện tại

```text
infrastructure/
├── http/
│   ├── bodyParser.ts
│   ├── dispatcher.ts
│   └── route.types.ts
└── database/
    └── mockData.ts
```

## HTTP

- [`dispatcher.ts`](./http/dispatcher.ts) nhận `IncomingMessage` và `ServerResponse` từ [`app.ts`](../app.ts). Nó chuẩn hóa URL, tìm route đã đăng ký, đọc body khi cần, gọi route handler và gửi JSON response.
- [`bodyParser.ts`](./http/bodyParser.ts) đọc body JSON, giới hạn kích thước 1 MB và ném `BodyParserError` nếu content type, kích thước hoặc JSON không hợp lệ.
- [`route.types.ts`](./http/route.types.ts) định nghĩa method, route group, handler và response contract mà dispatcher sử dụng.

Dispatcher trả `404` khi không tìm thấy path, `405` khi path có nhưng method không khớp, chuyển `AppError` và `BodyParserError` thành error response, còn lỗi không dự kiến được log và trả `500`.

## Database và mock data

[`database/mockData.ts`](./database/mockData.ts) hiện chỉ cung cấp account mẫu cho auth. [`app.ts`](../app.ts) nạp dữ liệu đó vào `AuthRepository` khi khởi động server.

Hiện tại chưa có kết nối SQL: `mockData.ts` là dữ liệu seed, còn `AuthRepository` giữ và truy vấn dữ liệu trong memory. Dữ liệu đăng ký trong lúc server chạy sẽ mất khi server khởi động lại.

Khi bổ sung loại dữ liệu mock mới, khai báo dữ liệu có kiểu tương ứng trong khu vực database và seed vào repository của module. Khi triển khai SQL, bổ sung connection/schema và repository SQL; không đặt query database trong dispatcher hoặc body parser.

## Luồng request

```text
app.ts → dispatcher → bodyParser (nếu request có body)
       → route handler/controller → service → repository
       → dispatcher gửi JSON response
```

`app.ts` mở HTTP server và chuyển request vào dispatcher; dispatcher điều phối vòng đời request/response, còn body parser chỉ phụ trách đọc/parse body.
