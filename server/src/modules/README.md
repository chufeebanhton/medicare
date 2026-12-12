# Modules

`modules/` nhóm code theo chức năng nghiệp vụ. Mỗi module chứa các thành phần cần cho chức năng đó như controller, service, repository contract, schema và types. Không xử lý HTTP socket hoặc query SQL trực tiếp trong controller/service.

## Module hiện có

Hiện có module `auth/` và module quản lý access token:

```text
modules/auth/
├── auth.controller.ts
├── auth.service.ts
├── auth.repository.ts
├── auth.schema.ts
├── auth.types.ts
└── index.ts

modules/accessToken/
├── accessToken.service.ts
└── accessToken.repository.ts

infrastructure/adapters/
├── data/
│   └── mock.data.ts
└── state/
    ├── auth.state.ts
    └── accessToken.state.ts
```

`index.ts` hiện chưa export public API; các nơi sử dụng đang import trực tiếp từng file.

## Vai trò các lớp auth

- `auth.controller.ts`: nhận body từ route handler, gọi schema/service và tạo `HttpResponse`.
- `auth.schema.ts`: kiểm tra body chưa tin cậy (`unknown`) và trả input có kiểu cụ thể; đăng ký yêu cầu `phoneNumber`, `gender`, `dateOfBirth` hợp lệ, dữ liệu sai thì ném `AppError`.
- `auth.service.ts`: xử lý login/register và password hashing; gọi `AccessTokenService` sau khi xác thực thông tin đăng nhập.
- `auth.repository.ts` và `accessToken.repository.ts`: hợp đồng giữa service và adapter lưu trữ. Account contract có kiểm tra tồn tại theo email và số điện thoại.
- Adapter `InMemoryAuthRepository` trong `infrastructure/adapters/state/auth.state.ts` lưu account cùng thông tin hồ sơ trong mảng in-memory và bảo vệ tính duy nhất khi tạo; `app.ts` khởi tạo adapter bằng dữ liệu từ `infrastructure/adapters/data/mock.data.ts`.
- `auth.types.ts`: kiểu input, user, account record và kết quả auth.
- `accessToken.service.ts`: phát hành token, hash token, kiểm tra token và thu hồi token theo user.
- Adapter `InMemoryAccessTokenRepository` trong `infrastructure/adapters/state/accessToken.state.ts` lưu hash token, user ID và hạn dùng trong `Map`.

## Luồng auth

```text
route → AuthController → schema → AuthService
                                  ├── AuthRepository (account)
                                  └── AccessTokenService
                                      └── AccessTokenRepository
```

Login/register được khai báo trong [`routes/auth.router.ts`](../routes/auth.router.ts). Middleware HTTP xác thực token và dispatcher chuyển lỗi `AppError` thành JSON; module không ghi response vào socket.

## Repository và adapter

- Repository contract nằm trong module tương ứng; adapter cụ thể nằm trong `infrastructure/adapters/`.
- `infrastructure/adapters/data/` chứa dữ liệu khởi tạo; `infrastructure/adapters/state/` là adapter in-memory và nguồn dữ liệu chính của Sprint 1.
- Chưa có SQL adapter. Khi triển khai, query SQL thuộc adapter SQL trong `infrastructure/adapters/`, không thuộc service hoặc file `*.repository.ts`.
- `createApp()` trong `app.ts` nhận repository contracts rồi constructor-inject chúng qua service, controller, router và dispatcher. `startServer()` chọn adapter in-memory cho ứng dụng đang chạy.
- Quy tắc validation đang triển khai được ghi trong [validation-rules.md](../../../docs/01_Requirements/validation-rules.md); đây chưa phải xác nhận thay đổi BE handoff.

## Giới hạn hiện tại

- Account repository và token repository hiện đều dùng memory; chưa có SQL.
- Mỗi lần gọi `createApp()` tạo dependency graph riêng; service không còn dùng cấu hình static/global.
- `AccessTokenService` quản lý token thử nghiệm có tiền tố `test-token-`; chỉ hash được lưu trong Map, hạn dùng 24 giờ.
- Dispatcher chỉ chạy middleware nếu route bật `authRequired`. Hiện health check được bảo vệ, còn login/register public. Dispatcher mới log `AuthenticatedContext`, chưa truyền context vào handler.
- Chưa có module doctor, patient, appointment hay slot.
