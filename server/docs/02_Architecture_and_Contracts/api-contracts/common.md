# API contracts hiện có

> **Trạng thái:** DRAFT | **Cập nhật:** 2026-12-13 | **Chủ sở hữu:** Nguyên

Tài liệu này ghi lại contract quan sát được từ các endpoint hiện có trong server: đăng ký, đăng nhập và health check. Đây là contract triển khai hiện tại, chưa thay thế handoff API được duyệt. Các tài liệu `api-endpoints.md` và `api-design-final.md` được liệt kê trong [`PROJECT_ARTIFACTS.md`](../../PROJECT_ARTIFACTS.md) hiện chưa có trong worktree này; cần API owner xác nhận trước khi nâng trạng thái tài liệu.

## Quy ước chung

- Base path: `/api/v1`.
- Request body của endpoint `POST` phải là JSON với `Content-Type: application/json`.
- Body tối đa 1 MB. JSON sai định dạng trả `400`; thiếu hoặc sai `Content-Type` trả `415`; body quá lớn trả `413`.
- Lỗi HTTP có dạng:

```json
{
  "status": "error",
  "message": "Error description"
}
```

- Route không tồn tại trả `404`. Path đúng nhưng method không được hỗ trợ trả `405` và có header `Allow`.
- Lỗi không dự kiến trả `500` với message `Internal server error`.

## `POST /auth/register`

Tạo tài khoản. Endpoint public và không phát hành access token.

### Request

```json
{
  "fullName": "Nguyen Van A",
  "email": "patient@example.com",
  "password": "secret123",
  "phoneNumber": "0901234567",
  "gender": "FEMALE",
  "dateOfBirth": "2000-01-15"
}
```

| Field | Type | Bắt buộc | Quy tắc hiện tại |
|---|---|---:|---|
| `fullName` | string | Có | Không được rỗng sau khi trim; giá trị được trim trước khi lưu. |
| `email` | string | Có | Không được rỗng; phải chứa `@`; được trim và chuyển thành lowercase trước khi lưu. |
| `password` | string | Có | Không được rỗng; tối thiểu 8 ký tự. |
| `phoneNumber` | string | Có | Trim; đúng 10 chữ số bắt đầu bằng `0`; phải duy nhất. |
| `gender` | `Gender` | Có | Một trong `MALE`, `FEMALE`, `OTHER`. |
| `dateOfBirth` | string | Có | Ngày hợp lệ theo `YYYY-MM-DD`; không ở tương lai. |

Email validation hiện chỉ kiểm tra có chứa `@`, không phải kiểm tra đầy đủ theo chuẩn email.

### Thành công

HTTP `201 Created`:

```json
{
  "status": "success",
  "message": "Registration successful",
  "data": {
    "id": 1,
    "fullName": "Nguyen Van A",
    "email": "patient@example.com",
    "phoneNumber": "0901234567",
    "gender": "FEMALE",
    "dateOfBirth": "2000-01-15"
  }
}
```

Response không chứa password hoặc password hash. Endpoint không phát hành access token sau đăng ký.

### Lỗi

| HTTP status | Trường hợp |
|---:|---|
| `400` | Body không hợp lệ, thiếu field, email/phone/gender/date không hợp lệ hoặc password ngắn hơn 8 ký tự. |
| `409` | Email hoặc số điện thoại đã tồn tại sau khi chuẩn hóa. |

## `POST /auth/login`

Đăng nhập. Endpoint public.

### Request

```json
{
  "email": "patient@example.com",
  "password": "secret123"
}
```

| Field | Type | Bắt buộc | Quy tắc hiện tại |
|---|---|---:|---|
| `email` | string | Có | Không được rỗng; phải chứa `@`; được trim và chuyển thành lowercase trước khi tra cứu. |
| `password` | string | Có | Chuỗi không rỗng. |

### Thành công

HTTP `200 OK`:

```json
{
  "status": "success",
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "fullName": "Nguyen Van A",
      "email": "patient@example.com"
    },
    "accessToken": "test-token-<32-hex-characters>"
  }
}
```

Token hiện là token thử nghiệm, có hiệu lực 24 giờ. Server chỉ lưu SHA-256 hash của token; client gửi token thô trong `Authorization: Bearer <accessToken>`.

### Lỗi

| HTTP status | Trường hợp |
|---:|---|
| `400` | Body không hợp lệ, thiếu field hoặc email không hợp lệ. |
| `401` | Email không tồn tại hoặc password sai; cả hai trường hợp dùng cùng message `Invalid email or password`. |

Khi password sai với email tồn tại, implementation hiện thu hồi các access token của account đó.

## `GET /health/check`

Health check hiện được bảo vệ bằng access token.

### Request

```http
Authorization: Bearer <accessToken>
```

### Thành công

HTTP `200 OK`; JSON response body là chuỗi:

```json
"OK"
```

### Lỗi

| HTTP status | Trường hợp |
|---:|---|
| `401` | Thiếu Bearer token, token không hợp lệ hoặc token hết hạn. |

## Giới hạn hiện tại

- `test-token-...` chỉ phục vụ luồng thử nghiệm, không phải cơ chế bảo mật production.
- Chưa có refresh-token, logout/revoke endpoint hoặc endpoint lấy thông tin user hiện tại.
- Đăng ký hiện kiểm tra email tồn tại trước khi tạo account; adapter lưu trữ vẫn phải bảo đảm tính duy nhất khi có request đồng thời.
