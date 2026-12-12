# Routes

Thư mục `routes/` khai báo các HTTP endpoint và gom chúng theo URL prefix. Route chỉ ánh xạ method/path đến controller handler; không đặt validation hay nghiệp vụ trong file route.

## Luồng đăng ký route

1. Mỗi router khai báo danh sách `RouteDefinition` gồm `method`, `path` và `handler`.
2. [`index.ts`](./index.ts) gom router thành `RouteGroup` và gán prefix.
3. [`dispatcher.ts`](../infrastructure/http/dispatcher.ts) ghép prefix với path, tìm route phù hợp, rồi gọi handler.
4. Handler nhận body (kiểu `unknown`) và request; controller kiểm tra body, gọi service và trả `HttpResponse`.

Các kiểu route được định nghĩa trong [`route.types.ts`](../infrastructure/http/route.types.ts).

## Routes hiện được đăng ký

Prefix đăng ký trong [`index.ts`](./index.ts): `/api/v1/auth`

| Method | Path đầy đủ | Handler | Mô tả |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/login` | `AuthController.login` | Đăng nhập |
| `POST` | `/api/v1/auth/register` | `AuthController.register` | Tạo tài khoản |

Body của các request `POST` được dispatcher đọc và parse JSON trước khi gọi handler. Schema/controller chịu trách nhiệm xác thực cấu trúc và giá trị đầu vào. Khi thành công, login trả status `200`, register trả `201`; lỗi được dispatcher chuyển thành JSON response.

## Thêm route

1. Khai báo endpoint trong router phù hợp, hoặc tạo router mới cho nhóm chức năng.
2. Dùng path tương đối với prefix, ví dụ `"/login"` dưới prefix `"/api/v1/auth"`.
3. Trỏ `handler` tới controller; không xử lý nghiệp vụ trực tiếp ở route.
4. Nếu tạo router mới, thêm router đó vào danh sách `RouteGroup` trong [`index.ts`](./index.ts).

`user.router.ts` hiện chưa có route và chưa được đăng ký trong [`index.ts`](./index.ts), nên chưa tạo endpoint user.