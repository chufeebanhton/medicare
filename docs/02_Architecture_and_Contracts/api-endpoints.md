# Danh sách endpoint API (`/api/v1`)

> **Trạng thái:** DRAFT | **Cập nhật:** 2026-12-09 | **Chủ sở hữu:** Nguyên

Bảng này là bản **Sprint 1** theo [decision-log.md](../00_Decisions/decision-log.md) (D-01 đến D-19). Thiết kế đầy đủ của BE nằm ở [api-design-final.md](./api-design-final.md); nhãn Sprint 1 / Sau MVP / Cần chốt từng mục nằm ở [scope-map.md](./scope-map.md). Chưa ai xác nhận, chờ Nguyên và Tuấn.

Server: `server/src/main.ts`, `node:http`, cổng 3000. Client Vite: cổng 5173. Hiện `server/src/main.ts` chưa có endpoint nào.

## Dạng response (D-05)

- Thành công: `{ "success": true, "data": T }`
- Lỗi: `{ "success": false, "error": { "code": "SLOT_TAKEN", "message": "..." } }`
- Mã lỗi theo bộ của QA, bọc trong envelope này (D-06). Chi tiết lỗi từng trường (`error.details`) còn chờ Nguyên (N8).

## Sprint 1

| Endpoint | Xác thực | Request | Kết quả | Trạng thái |
| --- | --- | --- | --- | --- |
| `POST /api/v1/auth/sessions` | Công khai | `{ identifier, password }`. Tạo Session, trả `Set-Cookie` | 200, `INVALID_CREDENTIALS` | URL do BE CONFIRMED; body theo D-03, chờ Nguyên (N4) |
| `DELETE /api/v1/auth/sessions/current` | Session | không | 200, hủy Session và xóa Cookie | CONFIRMED |
| `GET /api/v1/auth/me` | Session | không | 200 `PatientResponse`, `UNAUTHORIZED` | CONFIRMED |
| `GET /api/v1/doctors` | Session | lọc `?specialty=` (N14) | 200 danh sách bác sĩ | PROPOSED |
| `GET /api/v1/doctors/{doctorId}/time-slots?date=YYYY-MM-DD` | Session | không | 200, mỗi slot có `available` hoặc `booked` | Đề xuất của QA, chờ Nguyên (N3) |
| `POST /api/v1/appointments` | Session | `{ doctorId, timeSlotId, date, patientName, note? }` (D-08, N2) | 201 `APT-xxx`, `SLOT_TAKEN` (409), `VALIDATION_FAILED` | PROPOSED, chờ Nguyên |
| `POST /api/v1/test/reset` | Chỉ môi trường test | không | 200, đặt lại dữ liệu mock | QA sở hữu (D-15), chờ Nguyên (N10) |

## Sau MVP (giữ trong thiết kế BE, không làm trong Sprint 1)

| Nhóm | Endpoint BE đề xuất |
| --- | --- |
| Đăng ký, OTP (D-01) | `POST /api/v1/auth/otp-challenges`, `/otp-verifications`, `/registrations` |
| Hủy, xem lịch hẹn, đổi bác sĩ (D-09) | `POST /api/v1/appointments/{id}/cancellations`, `GET /api/v1/appointments/{id}`, `GET /api/v1/patients/me/appointments`, `POST .../doctor-rescheduling` |
| Schedule (D-17) | `GET /api/v1/doctors/{doctorId}/schedules`, `/schedules/{id}`, `/schedules/{id}/available-slots`, `/slots/{id}` |
| Chuyên khoa, cơ sở y tế | `GET /api/v1/specialties`, `/hospitals` |
| Thông báo (D-10) | `GET /api/v1/notifications`, `/notifications/{id}`, `PATCH .../read` |

## Mã lỗi (D-06, chờ Nguyên và Tuấn xác nhận: T2, N7)

- Bộ của QA: `VALIDATION_FAILED`, `INVALID_CREDENTIALS`, `UNAUTHORIZED`, `DOCTOR_NOT_FOUND`, `SLOT_TAKEN`.
- BE đã có trong `common.md`: `VALIDATION_ERROR`, `NOT_FOUND`, `CONFLICT`, `UNAUTHORIZED`, `FORBIDDEN`, `INTERNAL_ERROR`, `INVALID_CREDENTIALS` và các mã OTP/đăng ký (Sau MVP).
- Còn phải hợp nhất: `VALIDATION_ERROR` (BE) với `VALIDATION_FAILED` (QA). Không tự thêm mã mới khi chưa hỏi Nguyên.
