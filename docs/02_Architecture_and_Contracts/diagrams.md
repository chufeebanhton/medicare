# Sơ đồ ERD và UML Class (Sprint 1)

> **Trạng thái:** DRAFT | **Cập nhật:** 2026-12-09 | **Chủ sở hữu:** Nguyên

Hai sơ đồ này nhóm đã thống nhất ở thời điểm hiện tại và có thể thay đổi sau này.
Nguồn gốc: file draw.io do V cung cấp ngày 2026-12-09. Ảnh nằm trong `diagrams/`.

## ERD (MySQL-ready)

![Medicare ERD](./diagrams/medicare-erd.png)

Bảng: `patients`, `doctors`, `time_slots`, `appointments`. Khóa chính `id VARCHAR(10)`. `appointments` tham chiếu `patient_id`, `doctor_id`, `time_slot_id`.

## UML Class Diagram (happy path)

![Medicare UML Class Diagram](./diagrams/medicare-class-diagram.png)

`Patient` và `Doctor` cài đặt `Person`. `Appointment` liên kết `Patient`, `Doctor`, `TimeSlot`. Các phương thức `listMyAppointments`, `cancelAppointment`, `cancel` thuộc MVP-04 (không làm ở Sprint 1).

## Lệch so với BE handoff (cần nhóm quyết định)

Xem chi tiết và đề xuất trong [open-conflicts.md](./open-conflicts.md). Tóm tắt:

- Sơ đồ chưa có `Schedule`. `time_slots` chưa có `capacity` hoặc ngày; BE dùng `scheduleId` và `bookedCount` tính từ Appointment.
- `appointments` chưa có `status` và `reason`; BE có 5 trạng thái và trường `reason`.
- `patients` chưa có `dob`, `gender`; BE yêu cầu cho đăng ký.
- `doctors.specialty`, `hospital` là chuỗi; BE lọc theo `specialtyId`, `hospitalId`.
- Mã lịch hẹn kiểu chuỗi dạng `APT-xxx` (`VARCHAR(10)` đủ chứa).
- Hai sơ đồ không có Notification (ngoài Sprint 1).
