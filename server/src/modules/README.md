# Modules

`modules/` nhóm code theo chức năng nghiệp vụ. Mỗi module sở hữu controller, service, repository, schema và types của chức năng đó. Không xử lý HTTP socket hoặc query SQL trực tiếp trong controller/service.

## Module hiện có

Hiện chỉ có module `auth/`:

```text
modules/auth/
├── auth.controller.ts
├── auth.service.ts
├── auth.repository.ts
├── accessToken.repository.ts
├── auth.schema.ts
├── auth.types.ts
└── index.ts
```

`index.ts` hiện chưa export public API; các nơi sử dụng đang import trực tiếp từng file.

## Vai trò các lớp auth

- `auth.controller.ts`: nhận body từ route handler, gọi schema/service và tạo `HttpResponse`.
- `auth.schema.ts`: kiểm tra body chưa tin cậy (`unknown`) và trả input có kiểu cụ thể; dữ liệu sai thì ném `AppError`.
- `auth.service.ts`: xử lý login/register, password hashing, phát hành token thử nghiệm, hash token để lưu và tra user ID khi middleware xác thực.
- `auth.repository.ts`: hiện lưu account trong mảng in-memory; `seed()` nạp account mock.
- `accessToken.repository.ts`: hợp đồng `store`, `findUserId`, `revokeByUserId`. Adapter Map nằm ở `infrastructure/database/tokenAccess.ts`.
- `auth.types.ts`: kiểu input, user, account record và kết quả auth.

## Luồng auth

```text
route → AuthController → schema → AuthService
                                  ├── AuthRepository (account)
                                  └── AccessTokenRepository (token)
```

Login/register được khai báo trong [`routes/auth.router.ts`](../routes/auth.router.ts). Middleware HTTP xác thực token và dispatcher chuyển lỗi `AppError` thành JSON; module không ghi response vào socket.

## Giới hạn hiện tại

- Account repository và token repository hiện đều dùng memory; chưa có SQL.
- `AuthService` cấu hình `AccessTokenRepository` khi app khởi động. Account repository hiện vẫn dùng static methods.
- Login trả token thử nghiệm có tiền tố `test-token-` và hậu tố ngẫu nhiên. Chỉ hash token được lưu trong Map; token có hạn 24 giờ và mất khi server restart.
- Route cần auth được middleware xác thực, nhưng dispatcher mới log `AuthenticatedContext`, chưa truyền context vào handler.
- Chưa có module doctor, patient, appointment hay slot.
