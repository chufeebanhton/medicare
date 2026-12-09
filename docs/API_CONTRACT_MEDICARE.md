# API Contract đề xuất cho Medicare

> Tài liệu này chuyển ERD đề xuất trong [ERD Medicare](./ERD_MEDICARE.md) thành
> hợp đồng API REST để frontend và backend có thể triển khai thống nhất. Repo
> hiện chưa có API server; các route/payload dưới đây là đề xuất, chưa phải API
> đang chạy.

## 1. Quy ước chung

| Quy ước | Hợp đồng đề xuất |
|---|---|
| Base path | `/api/v1` |
| Giao thức | HTTPS, JSON UTF-8 |
| Tên trường JSON | `camelCase` |
| ID | Chuỗi trong JSON, dù DB dùng `BIGINT`, để tránh mất chính xác trong JavaScript |
| Thời gian | ISO 8601 có timezone; response chuẩn hóa UTC, ví dụ `2026-12-10T02:30:00Z` |
| Tiền | Chuỗi decimal và mã tiền tệ, ví dụ `"350000.00"` / `"VND"` |
| Authentication | `Authorization: Bearer <accessToken>` cho route cần đăng nhập |
| Tài khoản web | Refresh token nên nằm trong cookie `HttpOnly`, `Secure`, `SameSite`; cần bảo vệ CSRF và chốt domain/CORS khi triển khai |
| Pagination | `page` (mặc định 1), `pageSize` (mặc định 20, tối đa 100) |

Không tin các giá trị `feeAmount`, `doctorId`, `facilityId` do client tự gửi khi
đặt lịch. Client chỉ gửi `slotId`; server đọc slot và phí hiện hành từ dữ liệu
đã lưu.

## 2. Bản đồ API và ERD

```mermaid
flowchart LR
    WEB[Web client]
    API[REST API /api/v1]

    subgraph AUTH["Tài khoản và hồ sơ"]
        AUTHAPI["/auth/register<br/>/auth/login<br/>/auth/refresh<br/>/auth/logout<br/>/me"]
        PROFILEAPI["/me/patient-profiles"]
        ACCOUNT[(user_accounts)]
        PROFILE[(patient_profiles)]
    end

    subgraph CATALOG["Tra cứu bác sĩ và lịch"]
        CATALOGAPI["/specialties<br/>/doctors<br/>/facilities"]
        SLOTSAPI["/doctors/{id}/slots"]
        DOCTOR[(doctors)]
        SPECIALTY[(specialties)]
        DOCTOR_SPECIALTY[(doctor_specialties)]
        FACILITY[(facilities)]
        SLOT[(doctor_slots)]
    end

    subgraph BOOKING["Đặt và quản lý lịch"]
        APPOINTMENTAPI["/appointments"]
        EVENTAPI["/appointments/{id}/reschedule<br/>/appointments/{id}/cancel"]
        APPOINTMENT[(appointments)]
        EVENT[(appointment_events)]
        NOTIFICATIONAPI["/notifications"]
        NOTIFICATION[(notifications)]
    end

    WEB --> API
    API --> AUTHAPI
    API --> PROFILEAPI
    API --> CATALOGAPI
    API --> SLOTSAPI
    API --> APPOINTMENTAPI
    API --> EVENTAPI
    API --> NOTIFICATIONAPI

    AUTHAPI --> ACCOUNT
    PROFILEAPI --> PROFILE
    PROFILE --> ACCOUNT
    CATALOGAPI --> DOCTOR
    CATALOGAPI --> SPECIALTY
    CATALOGAPI --> DOCTOR_SPECIALTY
    CATALOGAPI --> FACILITY
    SLOTSAPI --> SLOT
    SLOT --> DOCTOR
    SLOT --> FACILITY
    APPOINTMENTAPI --> APPOINTMENT
    APPOINTMENT --> PROFILE
    APPOINTMENT --> SLOT
    EVENTAPI --> EVENT
    EVENT --> APPOINTMENT
    NOTIFICATIONAPI --> NOTIFICATION
```

### Nhóm endpoint

| Nhóm | Mục đích | Bảng ERD chính |
|---|---|---|
| Auth | Đăng ký, đăng nhập, refresh token, đăng xuất | `user_accounts`, `patient_profiles` |
| Catalog | Tìm chuyên khoa, bác sĩ, cơ sở | `doctors`, `specialties`, `doctor_specialties`, `facilities` |
| Slots | Xem khung giờ và phí đang mở | `doctor_slots` |
| Appointments | Đặt, xem, đổi, hủy lịch | `appointments`, `appointment_events` |
| Profiles | Quản lý người đi khám | `patient_profiles` |
| Notifications | Xem/đánh dấu đã đọc thông báo | `notifications` |

## 3. Luồng đặt lịch trực quan

Đây là hợp đồng quan trọng nhất trong flow: bước kiểm tra khung giờ còn trống
phải được lặp lại ở backend lúc xác nhận, vì dữ liệu có thể đổi sau khi người
dùng mở màn hình.

```mermaid
sequenceDiagram
    autonumber
    actor Patient as Người dùng
    participant Web as Web client
    participant API as Medicare API
    participant DB as Database
    participant Notify as Notification worker

    Patient->>Web: Chọn hồ sơ, slot và xem tóm tắt
    Web->>API: GET /doctors/{doctorId}/slots?from&to
    API->>DB: Đọc slot available, cơ sở, giờ và phí
    DB-->>API: Danh sách slot
    API-->>Web: 200 slots
    Patient->>Web: Xác nhận đặt lịch
    Web->>API: POST /appointments + Idempotency-Key
    API->>DB: BEGIN; khóa slot FOR UPDATE
    API->>DB: Kiểm tra slot, quyền hồ sơ, bác sĩ và cơ sở
    alt Slot còn trống và hồ sơ hợp lệ
        API->>DB: INSERT appointment + event
        API->>DB: UPDATE slot = booked; COMMIT
        API-->>Web: 201 confirmed + bookingCode + snapshot phí/giờ
        API-->>Notify: Gửi yêu cầu tạo thông báo xác nhận
        Web-->>Patient: Hiển thị xác nhận và mã đặt lịch
    else Slot vừa bị đặt hoặc không còn hợp lệ
        API->>DB: ROLLBACK
        API-->>Web: 409 SLOT_UNAVAILABLE
        Web-->>Patient: Báo slot không còn; đề xuất chọn giờ/bác sĩ khác
    else Hồ sơ không thuộc tài khoản
        API->>DB: ROLLBACK
        API-->>Web: 404 PROFILE_NOT_FOUND
        Web-->>Patient: Yêu cầu chọn hồ sơ hợp lệ
    end
```

Backend chỉ trả `201` sau khi transaction đặt lịch đã commit. Gửi SMS/email
không nằm trong transaction; lỗi gửi thông báo không được biến một lịch đã đặt
thành lỗi đặt lịch.

## 4. Endpoint contract

### 4.1 Authentication

| Method | Path | Auth | Kết quả |
|---|---|---|---|
| `POST` | `/auth/register` | Không | `201`; tạo tài khoản và hồ sơ `self` mặc định |
| `POST` | `/auth/login` | Không | `200`; access token và thông tin tài khoản |
| `POST` | `/auth/refresh` | Refresh cookie | `200`; cấp access token mới |
| `POST` | `/auth/logout` | Bearer + refresh cookie | `204`; thu hồi refresh token và xóa cookie |
| `GET` | `/me` | Bearer | `200`; tài khoản hiện tại |

`POST /auth/register` body:

```json
{
  "phone": "+84901234567",
  "email": "lan@example.com",
  "password": "••••••••••",
  "termsVersion": "2026-01",
  "profile": {
    "fullName": "Nguyen Thi Lan",
    "dateOfBirth": "1997-04-12",
    "gender": "female"
  }
}
```

`email`, `dateOfBirth`, `gender` có thể bỏ trống nếu sản phẩm cho phép. Client
gửi phiên bản điều khoản được chấp thuận; server tự ghi `termsAcceptedAt`.
Không gửi/lưu trường xác nhận mật khẩu.

`POST /auth/login` body:

```json
{
  "identifier": "+84901234567",
  "password": "••••••••••"
}
```

`identifier` nhận số điện thoại hoặc email. Không phân biệt lỗi “tài khoản không
tồn tại” và “mật khẩu sai” trong response công khai.

### 4.2 Catalog và lịch trống

| Method | Path | Auth | Query / kết quả |
|---|---|---|---|
| `GET` | `/specialties` | Không | `200`; danh sách chuyên khoa đang hoạt động |
| `GET` | `/facilities` | Không | `200`; danh sách cơ sở đang hoạt động |
| `GET` | `/doctors` | Không | `200`; tìm theo `query`, `specialtyId`, `facilityId`, `date`, `sort`, `page`, `pageSize` |
| `GET` | `/doctors/{doctorId}` | Không | `200`; hồ sơ bác sĩ và chuyên khoa |
| `GET` | `/doctors/{doctorId}/slots` | Không | `200`; lịch trống theo `from`, `to`, `facilityId`, `visitMode` |

`sort` nhận danh sách allowlist, ví dụ `soonest` hoặc `fee_asc`. Thời gian
`from`/`to` phải là ISO 8601; server chỉ trả slot `available`, không lộ thông
tin cá nhân của người đã đặt.

Response slot tối thiểu:

```json
{
  "data": [
    {
      "id": "slot_501",
      "doctorId": "doctor_21",
      "facility": {
        "id": "facility_3",
        "name": "Medicare - Quan 1"
      },
      "startsAt": "2026-12-10T02:30:00Z",
      "endsAt": "2026-12-10T03:00:00Z",
      "visitMode": "in_person",
      "fee": {
        "amount": "350000.00",
        "currency": "VND"
      }
    }
  ],
  "page": 1,
  "pageSize": 20,
  "total": 1
}
```

### 4.3 Hồ sơ người đi khám

| Method | Path | Auth | Kết quả |
|---|---|---|---|
| `GET` | `/me/patient-profiles` | Bearer | `200`; hồ sơ tài khoản được quyền quản lý |
| `POST` | `/me/patient-profiles` | Bearer | `201`; tạo hồ sơ người thân nếu MVP bật tính năng |
| `PATCH` | `/me/patient-profiles/{profileId}` | Bearer | `200`; cập nhật hồ sơ thuộc tài khoản |

API không nhận `accountId` từ body; backend lấy tài khoản từ access token. Nếu
hồ sơ không thuộc quyền quản lý của user, trả `404 PROFILE_NOT_FOUND` để không
tiết lộ hồ sơ của tài khoản khác.

### 4.4 Đặt và quản lý lịch hẹn

| Method | Path | Auth | Kết quả |
|---|---|---|---|
| `POST` | `/appointments` | Bearer | `201`; tạo lịch đã xác nhận |
| `GET` | `/appointments` | Bearer | `200`; lịch của các hồ sơ user quản lý |
| `GET` | `/appointments/{appointmentId}` | Bearer | `200`; chi tiết lịch thuộc phạm vi user |
| `POST` | `/appointments/{appointmentId}/reschedule` | Bearer | `200`; đổi slot thành công |
| `POST` | `/appointments/{appointmentId}/cancel` | Bearer | `200`; hủy lịch thành công |

Tạo lịch:

```http
POST /api/v1/appointments
Authorization: Bearer <accessToken>
Idempotency-Key: 93c04d4c-dc7e-44a6-a842-9b67dc3f9f09
Content-Type: application/json
```

```json
{
  "patientProfileId": "profile_17",
  "slotId": "slot_501",
  "reasonForVisit": "Kham dinh ky"
}
```

`reasonForVisit` có thể bỏ trống theo quyết định sản phẩm. `doctorId`, `facilityId`,
giờ khám và phí đều được suy ra từ slot ở server, không tin các giá trị client
tự gửi. Cùng một `Idempotency-Key` trong thời gian lưu khóa phải trả lại cùng
kết quả, không tạo hai lịch nếu client retry do timeout.

Response `201 Created`:

```json
{
  "data": {
    "id": "appointment_9001",
    "bookingCode": "MC-7K2P9",
    "status": "confirmed",
    "patientProfile": {
      "id": "profile_17",
      "fullName": "Nguyen Thi Lan"
    },
    "doctor": {
      "id": "doctor_21",
      "displayName": "BS. Nguyen An"
    },
    "facility": {
      "id": "facility_3",
      "name": "Medicare - Quan 1"
    },
    "slot": {
      "id": "slot_501",
      "startsAt": "2026-12-10T02:30:00Z",
      "endsAt": "2026-12-10T03:00:00Z",
      "visitMode": "in_person"
    },
    "fee": {
      "amount": "350000.00",
      "currency": "VND"
    },
    "confirmedAt": "2026-12-09T18:24:00Z"
  }
}
```

Danh sách lịch nhận `status=upcoming|past|cancelled` như bộ lọc tiện dụng; server
quy đổi sang trạng thái/thời gian lưu trong DB. Mỗi record vẫn trả status chuẩn
`confirmed`, `cancelled`, `completed` hoặc `no_show`.

Đổi lịch body:

```json
{
  "newSlotId": "slot_502"
}
```

Hủy lịch body có thể nhận lý do tùy chọn:

```json
{
  "reason": "Can doi lich"
}
```

Đổi/hủy phải kiểm tra quyền sở hữu, trạng thái hiện tại và chính sách thời hạn.
Thao tác đổi lịch thực hiện nguyên tử: giữ slot mới, giải phóng slot cũ, cập
nhật appointment và ghi event. Nếu slot mới đã bị chiếm, lịch cũ vẫn còn nguyên.

### 4.5 Thông báo

| Method | Path | Auth | Kết quả |
|---|---|---|---|
| `GET` | `/notifications` | Bearer | `200`; thông báo của tài khoản, phân trang |
| `POST` | `/notifications/{notificationId}/read` | Bearer | `200`; đánh dấu đã đọc (idempotent) |

Không đưa lý do khám, kết quả xét nghiệm hay nội dung nhạy cảm vào SMS/email.
Thông báo chứa thông tin tối thiểu và dẫn người dùng quay lại ứng dụng.

## 5. Format lỗi và status code

Mọi lỗi dùng cùng cấu trúc:

```json
{
  "error": {
    "code": "SLOT_UNAVAILABLE",
    "message": "Khung giờ vừa được người khác đặt. Hãy chọn khung giờ khác.",
    "fieldErrors": [],
    "requestId": "req_01JEV2..."
  }
}
```

| HTTP | `code` ví dụ | Khi dùng |
|---|---|---|
| `400` | `INVALID_REQUEST` | JSON sai định dạng hoặc query không hợp lệ |
| `401` | `UNAUTHENTICATED` | Thiếu/sai/hết hạn access token |
| `403` | `FORBIDDEN` | Đã đăng nhập nhưng không được phép thực hiện hành động |
| `404` | `PROFILE_NOT_FOUND`, `APPOINTMENT_NOT_FOUND` | Tài nguyên không tồn tại hoặc không thuộc quyền user |
| `409` | `SLOT_UNAVAILABLE`, `APPOINTMENT_NOT_CANCELLABLE` | Xung đột trạng thái nghiệp vụ |
| `422` | `VALIDATION_ERROR` | Trường không thỏa quy tắc; `fieldErrors` chỉ rõ trường |
| `429` | `RATE_LIMITED` | Vượt giới hạn đăng nhập/đăng ký/API |
| `500` | `INTERNAL_ERROR` | Lỗi chưa dự kiến; response không chứa stack trace |

Ví dụ lỗi giờ bị chiếm: trả `409 SLOT_UNAVAILABLE`, không tạo appointment mới;
frontend refresh danh sách slot rồi cho chọn giờ/bác sĩ khác.

## 6. Phần chưa thuộc API MVP

ERD đặt các kết quả xét nghiệm, điều trị và đơn thuốc ở phần mở rộng. Vì vậy,
không đưa vào contract MVP cho đến khi có phân quyền và yêu cầu nghiệp vụ:

- `GET /me/medical-records`
- `GET /me/lab-results`
- `GET /me/treatment-records`
- `GET /me/prescriptions`

Khi triển khai, các endpoint y tế phải giới hạn theo hồ sơ được ủy quyền, ghi
audit truy cập và không cho client tự tạo/sửa kết quả hoặc đơn thuốc nếu không
có vai trò chuyên môn phù hợp.

## 7. Điều cần chốt trước khi backend triển khai

1. Cơ chế phát hành/thu hồi access token và refresh token, thời hạn token, CSRF,
   CORS và domain cookie.
2. Số điện thoại/email cần xác minh ở bước nào; chính sách khóa và khôi phục tài
   khoản.
3. Hồ sơ người thân có nằm trong MVP không; quyền truy cập khi người đặt lịch và
   người đi khám khác nhau.
4. Quy ước trạng thái appointment/slot, thời hạn đổi/hủy và mã booking.
5. Cấu hình pagination, sort/filter và chính sách lưu `Idempotency-Key`.
6. API/version của nhà cung cấp gửi nhắc lịch; retry/dead-letter cho thông báo.

Đây là contract cấp sản phẩm để thống nhất giữa client/server, không thay thế
OpenAPI chi tiết hoặc migration database. Có thể chuyển từng endpoint/bảng trên
thành OpenAPI sau khi các quyết định ở mục này được xác nhận.
