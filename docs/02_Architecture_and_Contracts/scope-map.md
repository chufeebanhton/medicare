# Scope map: thiết kế BE và phạm vi Sprint 1

> **Trạng thái:** DRAFT | **Cập nhật:** 2026-12-09 | **Chủ sở hữu:** Nguyên (Vỹ lập bản nháp)

> [!IMPORTANT]
> Do Vỹ (QA) lập từ các file BE trên nhánh `dev-nguyen` (`architecture.md`, `api-contracts/common.md`, `data-model.md`, `api-design-final.md`). Chưa ai xác nhận. Nguyên và Tuấn sửa nếu sai. Các file của Nguyên **không bị sửa**: bảng này chỉ gắn nhãn sprint lên trên chúng.

**Cách dùng.** Chỉ làm những dòng nhãn **Sprint 1**. Dòng **Sau MVP** vẫn giữ trong thiết kế để làm bản cuối, nhưng không code trong Sprint 1. Dòng **Cần chốt** mâu thuẫn với quyết định ở `../00_Decisions/decision-log.md`, phải hỏi Nguyên trước khi làm.

Trạng thái trong file BE: `CONFIRMED` chỉ có phần Auth. Doctor, Schedule, Appointment, Notification đều `PROPOSED`.

## 1. Nền tảng

| Hạng mục | Nhãn | Ghi chú |
|---|---|---|
| `node:http`, cổng `3000`, dữ liệu in-memory, kiến trúc API, Service, Repository | Sprint 1 | Đã thống nhất. MySQL để Sprint 2 |
| Điểm vào của server | Cần chốt | Tài liệu BE ghi `src/server.ts`, repo dùng `server/src/main.ts` (D-14). Sửa tài liệu thành `main.ts` |
| Envelope `{success:true,data}` / `{success:false,error:{code,message}}` | Sprint 1 | D-05. Mã lỗi theo bộ của QA, bọc trong envelope này (D-06) |
| `error.details` cho lỗi 422 | Cần chốt | N8 trong `open-decisions-by-role.md` |

## 2. Auth

| Endpoint / nội dung | Nhãn | Ghi chú |
|---|---|---|
| `POST /api/v1/auth/sessions` (đăng nhập, cookie) | Sprint 1 | Body: `{identifier, password}` (D-03), không phải `{phone, password}` như BE |
| `DELETE /api/v1/auth/sessions/current` | Sprint 1 | |
| `GET /api/v1/auth/me` | Sprint 1 | |
| Cookie: tên, `HttpOnly`, `SameSite`, thời hạn | Cần chốt | BE ghi `PENDING`. Cần CORS có credentials (origin cụ thể) và `credentials: 'include'` ở FE |
| `POST .../otp-challenges`, `.../otp-verifications` | Sau MVP | OTP, `verificationToken` |
| `POST .../registrations` | Sau MVP | Đăng ký (D-01) |
| Mã lỗi OTP, token, `PHONE_ALREADY_EXISTS` | Sau MVP | Giữ trong `ErrorCode`, không xóa |

## 3. Bác sĩ

| Endpoint / nội dung | Nhãn | Ghi chú |
|---|---|---|
| `GET /api/v1/doctors` (danh sách, lọc chuyên khoa) | Sprint 1 | Cần đăng nhập. Lọc: BE dùng `specialtyId`, sơ đồ ERD dùng chuỗi `specialty` (N14) |
| `GET /api/v1/doctors/{doctorId}` | Sprint 1 (nếu FE cần) | Hỏi Ly |
| Phân trang, tìm kiếm theo tên | Sau MVP | |
| `GET /api/v1/specialties`, `/hospitals` | Sau MVP | Sơ đồ chỉ có chuỗi, chưa có bảng riêng |
| Chỉ trả bác sĩ `ACTIVE` | Cần chốt | ERD không có trạng thái bác sĩ. Đề xuất: thêm một cột `status` trên `Doctor` (mặc định `ACTIVE`), không cần bảng Schedule (N15) |

## 4. Lịch và khung giờ

| Endpoint / nội dung | Nhãn | Ghi chú |
|---|---|---|
| Bảng `Schedule` | Sau MVP (đề xuất, chờ Nguyên) | ERD (D-07) không có `Schedule`. Chuẩn bị sẵn: giữ `doctor_id`, `date`, `start_time` trên mỗi time slot. Sau này thêm bảng `schedules` (một dòng mỗi bác sĩ, mỗi ngày) và cột `schedule_id` cho phép null, điền bằng cách nhóm slot theo (bác sĩ, ngày) |
| `capacity`, `bookedCount`, `remainingCapacity` | Cần chốt | ERD không có. Nếu nhóm muốn có capacity sau MVP, báo Nguyên sớm: quy tắc 409 `SLOT_TAKEN` sẽ đổi thành đếm theo capacity và các test "lần đặt thứ hai trả 409" phải viết lại. Quy tắc MVP: mỗi bác sĩ, ngày, giờ một lịch (409 `SLOT_TAKEN`) |
| `GET /api/v1/schedules/{id}/available-slots` | Cần chốt | Đề xuất thay bằng `GET /api/v1/doctors/{doctorId}/time-slots?date=YYYY-MM-DD` (N3) |
| `GET /api/v1/doctors/{id}/schedules`, `/slots/{slotId}` | Sau MVP | |
| Định danh slot: `slotId` hay `timeSlotId` hay `slotTime` | Cần chốt | N2 |

## 5. Lịch hẹn

| Endpoint / nội dung | Nhãn | Ghi chú |
|---|---|---|
| `POST /api/v1/appointments` | Sprint 1 | Body theo sơ đồ (D-08): `doctorId`, slot, `date`, `patientName`, `note?`. Không có `scheduleId`, `reason`, DOB, giới tính |
| Id lịch hẹn `APT-xxx` (chuỗi) | Sprint 1 | D-16 |
| Chống đặt trùng 409 `SLOT_TAKEN` | Sprint 1 | N6. BE chưa có mã này |
| Trạng thái `PENDING`, `CONFIRMED`, `CANCELLED`, `COMPLETED`, `REJECTED` | Cần chốt | ERD không có cột `status`. MVP: đặt xong là xác nhận luôn |
| Giới hạn đặt trước 7 ngày, `reason` bắt buộc | Cần chốt | Tuấn (T3): đề xuất không bắt buộc ở MVP |
| Chặn ngày quá khứ | Cần chốt | Quy tắc đơn giản, hỏi Khoa |
| Hủy lịch (24 giờ), `POST .../cancellations` | Sau MVP | MVP-04 (D-09) |
| Đổi bác sĩ, `ALTERNATIVE_DOCTOR_NOT_FOUND` | Sau MVP | |
| Xem lịch của tôi, lịch của bác sĩ | Sau MVP | MVP-04 |
| `POST /api/v1/test/reset` | Sprint 1 | QA sở hữu, chỉ môi trường test (D-15). Không có trong tài liệu BE, cần Nguyên đồng ý |

## 6. Thông báo

| Nội dung | Nhãn | Ghi chú |
|---|---|---|
| Toàn bộ `Notification` (3 endpoint, `isRead`, `type`, `channel`) | Sau MVP | D-10. `type` và `channel` BE vẫn `PENDING` |

## 7. Mô hình dữ liệu

| Thực thể | Nhãn | Ghi chú |
|---|---|---|
| `Patient`, `Doctor`, `Appointment`, `TimeSlot` | Sprint 1 | Theo ERD, class diagram (D-07) |
| `Session` | Sprint 1 | Lưu bộ nhớ, truyền bằng cookie |
| `OTPChallenge` | Sau MVP | |
| `Schedule`, `Specialty`, `Hospital`, `Notification` | Sau MVP / Cần chốt | |
| `PatientProfile`, hồ sơ bệnh án, đơn thuốc, thanh toán | V2 | BE đã ghi ngoài MVP |

## 8. Lỗi nhỏ trong tài liệu BE

- `common.md`: `enum ErrorCode` thiếu dấu `{` mở. Sửa.
- `common.md`: "không xóa hoặc gộp" các mã lỗi, nhưng D-06 thêm `SLOT_TAKEN`, `DOCTOR_NOT_FOUND`, `VALIDATION_FAILED` và các mã khác. Cần Nguyên đồng ý bổ sung.
- `api-design-final.md` mục 8 liệt kê khoảng cách giữa tài liệu và code (ví dụ `CreateAppointmentRequest` chưa có các trường người đi khám). Phần này sẽ đổi theo D-08.

## 9. Quy tắc cho agent và thành viên

- Không code mục **Sau MVP** trong Sprint 1, kể cả khi file BE ghi "baseline đã phê duyệt".
- Mục **Cần chốt**: hỏi Nguyên hoặc Tuấn, không tự đoán.
- Khi một mục được chốt, đổi nhãn tại đây và ghi một dòng vào `decision-log.md`.
