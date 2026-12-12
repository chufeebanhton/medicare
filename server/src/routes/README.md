# Routes

Thư mục `routes/` khai báo HTTP method, path, handler và nhóm endpoint theo URL prefix. Route chỉ ánh xạ request đến handler; validation và nghiệp vụ thuộc schema/controller/service.

## Luồng đăng ký và dispatch

1. Router khai báo `RouteDefinition` gồm `method`, `path`, `handler`, và tùy chọn `authRequired`.
2. [`index.ts`](./index.ts) gom router vào `RouteGroup` với prefix.
3. [`dispatcher.ts`](../infrastructure/http/dispatcher.ts) ghép prefix, tìm route theo path rồi method.
4. Sau khi tìm được route, dispatcher gọi access-token middleware nếu `authRequired: true`; xác thực thất bại sẽ trả lỗi trước khi body được đọc.
5. Dispatcher đọc JSON body cho `POST`, `PUT`, `PATCH`, rồi gọi handler và gửi response.

Kiểu dữ liệu route nằm trong [`route.types.ts`](../infrastructure/http/route.types.ts). `RouteHandler` hiện nhận body và `IncomingMessage`; dispatcher chưa truyền `AuthenticatedContext` vào handler.

## Routes hiện được đăng ký

| Method | Path đầy đủ | Bảo vệ | Mô tả |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/login` | Không | Đăng nhập, response có `data.accessToken` |
| `POST` | `/api/v1/auth/register` | Không | Tạo tài khoản |
| `GET` | `/api/v1/health/check` | Có | Health check, hiện dùng thử access-token middleware |

Login trả token thử nghiệm có tiền tố `test-token-` và hậu tố ngẫu nhiên. Để gọi health check, gửi header:

```http
Authorization: Bearer <data.accessToken>
```

Giá trị cần gửi là token thô trong response login, không gồm tên field JSON hay dấu ngoặc kép.

## Thêm route

1. Khai báo endpoint trong router của module phù hợp.
2. Dùng path tương đối với prefix, ví dụ `"/login"` dưới `/api/v1/auth`.
3. Đặt `authRequired: true` chỉ khi endpoint cần xác thực; route không đặt cờ này là public.
4. Trỏ `handler` tới controller; không xử lý nghiệp vụ trong route.
5. Nếu tạo router mới, thêm router và prefix vào [`index.ts`](./index.ts).

`user.router.ts` hiện chưa có route và chưa được đăng ký.
