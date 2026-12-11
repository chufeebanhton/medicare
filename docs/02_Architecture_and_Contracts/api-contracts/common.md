<!-- Nguồn: nhánh dev-nguyen (chufeebanhton/medicare), commit 2026-12-08 "sap xep lai cau truc backend", đường dẫn gốc server/src/docs/api-contracts/common.md. Bản sao nguyên văn, chưa chỉnh sửa (lưu ý: dòng enum ErrorCode thiếu dấu mở ngoặc nhọn, BE cần sửa ở nguồn). -->

# Common Contract

> **Trạng thái:** DRAFT | **Cập nhật:** 2026-12-09 | **Chủ sở hữu:** Nguyên

Common Contract là nguồn định nghĩa các kiểu và cấu trúc dùng chung trong MediCare. Giá trị `CONFIRMED` biểu thị quyết định đã có trong baseline tài liệu; `PROPOSED` là mapping cần nhóm xác nhận.

## Shared Types

```ts
type Gender = "MALE" | "FEMALE" | "OTHER";

type AppointmentStatus =
  | "PENDING"
  | "CONFIRMED"
  | "CANCELLED"
  | "COMPLETED"
  | "REJECTED";

type NotificationStatus = "PENDING" | "SENT" | "FAILED";
```

`Gender`, `AppointmentStatus` và `NotificationStatus` có cùng một tập giá trị trong các tài liệu. Không định nghĩa biến thể riêng theo từng API.

## ErrorCode

Các mã sau được giữ lại từ Common Contract và API Design hiện tại:

### Common Error Codes

- `VALIDATION_ERROR`
- `NOT_FOUND`
- `CONFLICT`
- `UNAUTHORIZED`
- `FORBIDDEN`
- `INTERNAL_ERROR`

### Authentication Error Codes

- `INVALID_OTP`
- `OTP_EXPIRED`
- `INVALID_VERIFICATION_TOKEN`
- `VERIFICATION_TOKEN_EXPIRED`
- `PHONE_ALREADY_EXISTS`
- `INVALID_CREDENTIALS`

### Appointment Error Codes

- `ALTERNATIVE_DOCTOR_NOT_FOUND`

Không xóa hoặc gộp các mã trên. Các Error Code trong API Design phải được khai báo tại đây.

```ts
enum ErrorCode 
  VALIDATION_ERROR = "VALIDATION_ERROR",
  NOT_FOUND = "NOT_FOUND",
  CONFLICT = "CONFLICT",
  UNAUTHORIZED = "UNAUTHORIZED",
  FORBIDDEN = "FORBIDDEN",
  INTERNAL_ERROR = "INTERNAL_ERROR",
  INVALID_OTP = "INVALID_OTP",
  OTP_EXPIRED = "OTP_EXPIRED",
  INVALID_VERIFICATION_TOKEN = "INVALID_VERIFICATION_TOKEN",
  VERIFICATION_TOKEN_EXPIRED = "VERIFICATION_TOKEN_EXPIRED",
  PHONE_ALREADY_EXISTS = "PHONE_ALREADY_EXISTS",
  INVALID_CREDENTIALS = "INVALID_CREDENTIALS",
  ALTERNATIVE_DOCTOR_NOT_FOUND = "ALTERNATIVE_DOCTOR_NOT_FOUND",
}
```

### HTTP Status mapping

| ErrorCode | HTTP Status | Trạng thái |
| :--- | :--- | :--- |
| `VALIDATION_ERROR` | `400 Bad Request` | `CONFIRMED` |
| `INVALID_OTP` | `400 Bad Request` | `CONFIRMED` |
| `OTP_EXPIRED` | `400 Bad Request` | `CONFIRMED` |
| `INVALID_VERIFICATION_TOKEN` | `400 Bad Request` | `CONFIRMED` |
| `VERIFICATION_TOKEN_EXPIRED` | `400 Bad Request` | `CONFIRMED` |
| `PHONE_ALREADY_EXISTS` | `409 Conflict` | `CONFIRMED` |
| `INVALID_CREDENTIALS` | `401 Unauthorized` | `CONFIRMED` |
| `UNAUTHORIZED` | `401 Unauthorized` | `CONFIRMED` |
| `NOT_FOUND` | `404 Not Found` | `PROPOSED` |
| `CONFLICT` | `409 Conflict` | `PROPOSED` |
| `FORBIDDEN` | `403 Forbidden` | `PROPOSED` |
| `INTERNAL_ERROR` | `500 Internal Server Error` | `PROPOSED` |
| `ALTERNATIVE_DOCTOR_NOT_FOUND` | `404 Not Found` | `PROPOSED` |

Các mapping `PROPOSED` cần được nhóm xác nhận. Mỗi API Design cần chỉ rõ mapping phù hợp nếu quy tắc chung không áp dụng.

## ApiError

```ts
interface ApiError {
  code: ErrorCode;
  message: string;
}
```

## ApiResponse<T>

Mọi endpoint thuộc API Layer dùng cùng response envelope:

```ts
type ApiResponse<T> =
  | { success: true; data: T }
  | { success: false; error: ApiError };
```

Response body thành công hoặc thất bại đều tuân theo cấu trúc này. HTTP status code vẫn được gửi trong HTTP response và không thay thế `ApiResponse<T>`.

## PatientResponse

`PatientResponse` là dữ liệu Patient an toàn để trả về Frontend:

```ts
interface PatientResponse {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
  dob: string;
  gender: Gender;
  createdAt: string;
}
```

`PatientResponse` không chứa `password`. Password chỉ tồn tại trong dữ liệu Patient nội bộ để xác thực.

## Notification Type and Channel

Tập giá trị chính thức của Notification `type` và `channel` chưa được nhóm chốt: `PENDING`. Không xem các giá trị đang có trong code hoặc ví dụ là quyết định API đã xác nhận cho đến khi nhóm phê duyệt.
