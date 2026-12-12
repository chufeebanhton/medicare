# Modules

Thư mục `modules/` nhóm code theo chức năng nghiệp vụ. Mỗi module nên sở hữu luồng của mình, ví dụ auth, doctors hoặc appointments; không đưa xử lý HTTP cấp thấp hay truy vấn database trực tiếp vào controller/service.

## Module hiện có

Hiện chỉ có module `auth/`:

```text
modules/auth/
├── auth.controller.ts
├── auth.service.ts
├── auth.repository.ts
├── auth.schema.ts
├── auth.types.ts
└── index.ts
```

`index.ts` hiện chưa export public API; code bên ngoài module đang import trực tiếp các file cần dùng.

## Vai trò các lớp trong auth

- `auth.controller.ts`: nhận body từ route handler, gọi schema để parse/validate, gọi service và tạo `HttpResponse`.
- `auth.schema.ts`: kiểm tra body đầu vào chưa tin cậy (`unknown`) và trả về input có kiểu cụ thể; dữ liệu sai sẽ ném `AppError`.
- `auth.service.ts`: xử lý nghiệp vụ đăng nhập/đăng ký, chuẩn hóa email, kiểm tra mật khẩu và gọi repository.
- `auth.repository.ts`: hiện truy vấn và ghi account vào mảng trong memory; `seed()` nạp dữ liệu mock.
- `auth.types.ts`: khai báo kiểu input, user, record và kết quả auth.

## Luồng auth

```text
route → AuthController → schema → AuthService → AuthRepository
                    ← HttpResponse
```

Routes hiện đăng ký `POST /api/v1/auth/login` và `POST /api/v1/auth/register`; xem [`routes/README.md`](../routes/README.md). HTTP dispatcher chuyển lỗi `AppError` thành JSON error response; module không tự ghi response vào socket.

## Giới hạn hiện tại

- Repository là implementation in-memory, không phải SQL repository.
- Service gọi trực tiếp các static method của `AuthRepository`; repository contract chưa được tách thành interface và chưa có dependency injection.
- Login trả `accessToken: null`; chưa triển khai token.
- Chưa có modules cho doctor, patient, appointment hay slot.

Khi thêm chức năng, tạo module theo nghiệp vụ và giữ ranh giới controller → service → repository. Chỉ thêm router/endpoint cho chức năng khi cần expose qua HTTP. Khi chuyển sang SQL, có thể thay repository implementation; để service không phải đổi theo database, cần tách contract và inject implementation trước hoặc cùng lúc với migration.
