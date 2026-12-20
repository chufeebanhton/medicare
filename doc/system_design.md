# Server: kiến trúc hiện tại

Tài liệu này mô tả code đang có. Server dùng Node.js `node:http`, TypeScript và modular monolith; chưa dùng DI container. Hiện chỉ có module healthcheck.

## Các phần chính

- `src/main.ts` khởi động server; `src/app.ts` là composition root, tạo `Database`, đăng ký routes và tạo `Dispatcher`.
- `src/infrastructure/http/Dispatcher.ts` tìm route theo method/path, đọc JSON body cho `POST`/`PUT`/`PATCH` (tối đa 1 MB), gọi handler và gửi response.
- `src/infrastructure/database/` quản lý MariaDB pool. `Database.healthCheck()` mượn connection và ping DB; `Database.query()` gửi SQL cùng tham số; `close()` đóng pool.
- `src/modules/health/` chứa factory, route, controller, service và repository contract của healthcheck. Factory tự nối các thành phần và trả về một `RouteGroup`.
- `src/infrastructure/database/health.repository.ts` là adapter nối health repository với `Database`.
- `src/routes/index.ts` là registry tường minh: gọi factory từng module và tạo `Map` mà Dispatcher dùng. `API_PREFIX` mặc định là `/api/v1`.
- `src/shared/responseHepler/` tạo success response và ánh xạ `ApiError` sang HTTP error response.

## Luồng dữ liệu

Khi khởi động:

```text
main.ts → startServer() → createApp()
        → Database + route registry → Dispatcher → node:http server
```

Khi gọi `GET /api/v1/health/check`:

```text
request → Dispatcher tìm route
        → HealthController → HealthService
        → HealthRepository → DatabaseHealthRepository
        → Database.healthCheck() → MariaDB ping
```

DB hoạt động thì trả `200` với trạng thái `ok`; DB không sẵn sàng thì controller ném `ApiError` và server trả `503`. Các lỗi khác được ánh xạ qua `errorMap`.

## Mở rộng thêm module

1. Tạo `src/modules/<feature>/` và một factory `<feature>.module.ts`. Factory nhận dependency cần thiết, tự nối repository, service, controller và route, rồi trả `RouteGroup`.
2. Đặt luật nghiệp vụ trong service; để controller xử lý HTTP, còn repository định nghĩa thao tác dữ liệu. SQL thuộc adapter ở `src/infrastructure/database/`, không đặt trong route/controller/service.
3. Đăng ký factory mới trong danh sách `modules` tại `src/routes/index.ts`. Với dependency cục bộ của feature, `app.ts` không cần thay đổi. Nếu module cần hạ tầng dùng chung mới, khởi tạo dependency đó tại composition root rồi truyền qua registry.
4. Viết test cho use case hoặc HTTP flow của module mới.

Registry được giữ tường minh để dễ thấy module nào đang hoạt động; không tự quét thư mục hay tự đăng ký bằng side effect.

## Chưa triển khai

`authRequired` mới là cờ trên route; nhánh xử lý auth trong `Dispatcher` hiện để trống. Chưa có module nghiệp vụ khác hoặc repository feature dùng `Database.query()`.