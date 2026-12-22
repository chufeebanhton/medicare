# Từ điển dữ liệu MediCare

[English](data-dictionary.md) · Tiếng Việt

> [!IMPORTANT]
> **Bản nháp.** Nguyên (BE) và Tuấn (lead) chưa duyệt; schema có thể còn thay đổi. **TBD** nghĩa là tài liệu thiết kế chưa trả lời.

Mọi cột của 14 bảng. Phần tổng quan ở [data-model.vi.md](data-model.vi.md).

## Mục lục

- [users](#users)
- [sessions](#sessions)
- [patients](#patients)
- [doctors](#doctors)
- [specialties](#specialties)
- [hospitals](#hospitals)
- [schedules](#schedules)
- [time_slots](#time_slots)
- [appointments](#appointments)
- [medical_records](#medical_records-v2)
- [lab_results](#lab_results-v2)
- [prescriptions](#prescriptions-v2)
- [prescription_items](#prescription_items-v2)
- [otp_challenges](#otp_challenges-v2)

## users

Một tài khoản đăng nhập, cho mọi vai trò.

| Cột | Kiểu | Khóa | Null | Ý nghĩa |
| --- | --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | PK | Không | Khóa chính, do database cấp. |
| `phone` | `VARCHAR(20)` | UQ | Không | Số điện thoại. Bắt buộc, không trùng. |
| `email` | `VARCHAR(100)` | UQ | Có | Email. Không bắt buộc, không trùng nếu có. |
| `password_hash` | `VARCHAR(255)` | | Không | Mật khẩu đã băm. Bác sĩ trong MVP có giá trị `DISABLED` nên không đăng nhập được. Cách băm: xem [Mật khẩu](data-model.vi.md#mật-khẩu). |
| `role` | `ENUM(PATIENT, DOCTOR, ADMIN)` | | Không | Loại tài khoản. Chưa có kế hoạch làm màn hình admin. |
| `full_name` | `VARCHAR(100)` | | Không | Họ và tên. |
| `dob` | `DATE` | | Không | Ngày sinh. |
| `gender` | `ENUM(MALE, FEMALE, OTHER)` | | Không | Giới tính. Frontend hiển thị nhãn. |
| `created_at` | `DATETIME` | | Không | Thời điểm tạo dòng. |
| `updated_at` | `DATETIME` | | Không | Thời điểm sửa gần nhất. |

## sessions

Một thiết bị đang đăng nhập.

| Cột | Kiểu | Khóa | Null | Ý nghĩa |
| --- | --- | --- | --- | --- |
| `id` | `CHAR(64)` | PK | Không | Token ngẫu nhiên. Client gửi trong header `Authorization: Bearer`, kèm header `user_id`. Cookie: **TBD**. |
| `user_id` | `INT UNSIGNED` | FK → users | Không | Chủ của phiên. Xóa user thì phiên bị xóa theo. |
| `expires_at` | `DATETIME` | | Không | Thời điểm hết hạn. Đề xuất: 7 ngày, hoặc 30 ngày nếu chọn “Duy trì đăng nhập”. |
| `revoked_at` | `DATETIME` | | Có | Được ghi khi đăng xuất và đổi mật khẩu. `NULL` là chưa thu hồi. Thao tác admin: **TBD**. |
| `created_at` | `DATETIME` | | Không | Thời điểm tạo dòng. |

- Phiên chỉ hợp lệ khi `revoked_at IS NULL` và `expires_at` còn ở tương lai.

## patients

Hồ sơ một bệnh nhân. Họ tên, ngày sinh, giới tính nằm ở `users`.

| Cột | Kiểu | Khóa | Null | Ý nghĩa |
| --- | --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | PK | Không | Khóa chính, do database cấp. |
| `user_id` | `INT UNSIGNED` | FK, UQ → users | Không | Tài khoản của bệnh nhân. Mỗi tài khoản một hồ sơ. |
| `created_at` | `DATETIME` | | Không | Thời điểm tạo dòng. |
| `updated_at` | `DATETIME` | | Không | Thời điểm sửa gần nhất. |

## doctors

Hồ sơ công khai của một bác sĩ. Họ tên, ngày sinh, giới tính nằm ở `users`.

| Cột | Kiểu | Khóa | Null | Ý nghĩa |
| --- | --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | PK | Không | Khóa chính, do database cấp. |
| `user_id` | `INT UNSIGNED` | FK, UQ → users | Không | Tài khoản của bác sĩ. Bác sĩ nào cũng có. |
| `specialty_id` | `INT UNSIGNED` | FK → specialties | Không | Chuyên khoa của bác sĩ (một). |
| `hospital_id` | `INT UNSIGNED` | FK → hospitals | Không | Cơ sở của bác sĩ (một). Khi đặt lịch chỉ xem, không sửa. |
| `degree` | `VARCHAR(50)` | | Không | Học vị hoặc chức danh. |
| `practicing_since` | `YEAR` | | Không | Năm bắt đầu hành nghề. Số năm kinh nghiệm được tính từ cột này. |
| `bio` | `TEXT` | | Có | Giới thiệu ngắn. |
| `avatar_url` | `VARCHAR(255)` | | Có | Đường dẫn ảnh đại diện. |
| `consultation_fee` | `INT UNSIGNED` | | Không | Phí khám hiện tại (VND). |
| `status` | `ENUM(ACTIVE, INACTIVE)` | | Không | Chỉ đặt được bác sĩ `ACTIVE`. Bác sĩ tự đổi, khi đã có đăng nhập cho bác sĩ (backlog). |
| `created_at` | `DATETIME` | | Không | Thời điểm tạo dòng. |
| `updated_at` | `DATETIME` | | Không | Thời điểm sửa gần nhất. |

## specialties

Một chuyên khoa. Dữ liệu seed.

| Cột | Kiểu | Khóa | Null | Ý nghĩa |
| --- | --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | PK | Không | Khóa chính, do database cấp. |
| `name` | `VARCHAR(100)` | UQ | Không | Tên, không trùng. |
| `description` | `TEXT` | | Có | Mô tả. |
| `created_at` | `DATETIME` | | Không | Thời điểm tạo dòng. |

## hospitals

Một cơ sở khám. Dữ liệu seed. Dùng cho trang bệnh viện.

| Cột | Kiểu | Khóa | Null | Ý nghĩa |
| --- | --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | PK | Không | Khóa chính, do database cấp. |
| `name` | `VARCHAR(150)` | UQ | Không | Tên, không trùng. |
| `address` | `VARCHAR(255)` | | Không | Địa chỉ. |
| `phone` | `VARCHAR(20)` | | Không | Số điện thoại liên hệ. |
| `description` | `TEXT` | | Có | Mô tả. |
| `image_url` | `VARCHAR(255)` | | Có | Đường dẫn ảnh. |
| `opening_hours` | `VARCHAR(100)` | | Có | Giờ mở cửa dạng chữ. Không quyết định khung giờ nào tồn tại. |
| `created_at` | `DATETIME` | | Không | Thời điểm tạo dòng. |

## schedules

Một bác sĩ trong một ngày.

| Cột | Kiểu | Khóa | Null | Ý nghĩa |
| --- | --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | PK | Không | Khóa chính, do database cấp. |
| `doctor_id` | `INT UNSIGNED` | FK → doctors | Không | Bác sĩ. |
| `work_date` | `DATE` | | Không | Ngày. |
| `status` | `ENUM(WORKING, OFF)` | | Không | Ngày `OFF` không có khung giờ. |
| `created_at` | `DATETIME` | | Không | Thời điểm tạo dòng. |

- `uq_doctor_date (doctor_id, work_date)`: mỗi bác sĩ một dòng cho mỗi ngày.

## time_slots

Một khung giờ 30 phút.

| Cột | Kiểu | Khóa | Null | Ý nghĩa |
| --- | --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | PK | Không | Khóa chính, do database cấp. |
| `schedule_id` | `INT UNSIGNED` | FK → schedules | Không | Ngày làm việc. Khung giờ lấy ngày từ đây. |
| `start_time` | `TIME` | | Không | Giờ bắt đầu. Chỉ phút 00 hoặc 30. |
| `end_time` | `TIME (virtual)` | | Không | Tự tính: bắt đầu + 30 phút. Không ghi vào. |
| `created_at` | `DATETIME` | | Không | Thời điểm tạo dòng. |

- `uq_schedule_start (schedule_id, start_time)`: không trùng khung giờ.
- `chk_grid`: phút bắt đầu là 00 hoặc 30, giây bằng 0.

## appointments

Một lần đặt của một bệnh nhân cho một khung giờ.

| Cột | Kiểu | Khóa | Null | Ý nghĩa |
| --- | --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | PK | Không | Khóa chính, do database cấp. |
| `rescheduled_from_id` | `INT UNSIGNED` | FK → appointments | Có | Lịch hẹn đã hủy mà dòng này thay thế. |
| `patient_id` | `INT UNSIGNED` | FK → patients | Không | Người đặt. Chỉ đặt cho chủ tài khoản. |
| `hospital_id` | `INT UNSIGNED` | FK → hospitals | Không | Cơ sở được chép lại lúc đặt. |
| `time_slot_id` | `INT UNSIGNED` | FK → time_slots | Không | Khung giờ đã đặt. Bác sĩ và ngày lấy từ đây. |
| `visit_type` | `ENUM(IN_PERSON)` | | Không | Hình thức khám. |
| `reason` | `VARCHAR(255)` | | Không | Lý do khám. Bắt buộc. |
| `note` | `TEXT` | | Có | Ghi chú, không bắt buộc. |
| `fee` | `INT UNSIGNED` | | Không | Phí (VND) chép lại lúc đặt. Không phải dữ liệu thanh toán. |
| `status` | `ENUM(PENDING, CONFIRMED, CANCELLED, COMPLETED, REJECTED)` | | Không | MVP tạo `CONFIRMED`. Bác sĩ chuyển sang `COMPLETED`, `REJECTED`, khi đã có đăng nhập cho bác sĩ (backlog). |
| `cancelled_at` | `DATETIME` | | Có | Thời điểm hủy. Chỉ bệnh nhân được hủy, chậm nhất 30 phút trước giờ bắt đầu. |
| `created_at` | `DATETIME` | | Không | Thời điểm tạo dòng. |
| `updated_at` | `DATETIME` | | Không | Thời điểm sửa gần nhất. |
| `active_slot_id` | `INT UNSIGNED (virtual)` | UQ | Có | Bằng `time_slot_id` khi `PENDING` hoặc `CONFIRMED`, còn lại `NULL`. Không ghi vào. |

- Mỗi khung giờ một lịch còn hiệu lực. Lần đặt thứ hai lỗi, API trả `409 SLOT_TAKEN`.

## medical_records (V2)

Kết quả của bác sĩ cho một lần khám.

| Cột | Kiểu | Khóa | Null | Ý nghĩa |
| --- | --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | PK | Không | Khóa chính, do database cấp. |
| `appointment_id` | `INT UNSIGNED` | FK, UQ → appointments | Không | Lần khám. Mỗi lần tối đa một bản ghi. |
| `diagnosis` | `TEXT` | | Không | Chẩn đoán. |
| `treatment` | `TEXT` | | Không | Điều trị. |
| `advice` | `TEXT` | | Không | Lời dặn. |
| `follow_up_date` | `DATE` | | Có | Ngày tái khám. |
| `created_at` | `DATETIME` | | Không | Thời điểm tạo dòng. |

## lab_results (V2)

Một kết quả xét nghiệm của một lần khám.

| Cột | Kiểu | Khóa | Null | Ý nghĩa |
| --- | --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | PK | Không | Khóa chính, do database cấp. |
| `appointment_id` | `INT UNSIGNED` | FK → appointments | Không | Lần khám. |
| `test_date` | `DATE` | | Không | Ngày xét nghiệm. |
| `test_name` | `VARCHAR(150)` | | Không | Tên xét nghiệm. |
| `result_value` | `VARCHAR(100)` | | Không | Kết quả dạng chữ, ví dụ "Âm tính". |
| `unit` | `VARCHAR(20)` | | Có | Đơn vị. |
| `reference_range` | `VARCHAR(100)` | | Có | Khoảng tham chiếu. |
| `created_at` | `DATETIME` | | Không | Thời điểm tạo dòng. |

## prescriptions (V2)

Một đơn thuốc của một lần khám.

| Cột | Kiểu | Khóa | Null | Ý nghĩa |
| --- | --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | PK | Không | Khóa chính, do database cấp. |
| `appointment_id` | `INT UNSIGNED` | FK → appointments | Không | Lần khám. |
| `issued_at` | `DATETIME` | | Không | Thời điểm kê đơn. |
| `created_at` | `DATETIME` | | Không | Thời điểm tạo dòng. |

## prescription_items (V2)

Một dòng thuốc trong đơn.

| Cột | Kiểu | Khóa | Null | Ý nghĩa |
| --- | --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | PK | Không | Khóa chính, do database cấp. |
| `prescription_id` | `INT UNSIGNED` | FK → prescriptions | Không | Đơn thuốc. |
| `drug_name` | `VARCHAR(150)` | | Không | Tên thuốc, nhập tự do. |
| `dosage` | `VARCHAR(100)` | | Không | Liều dùng. |
| `quantity` | `INT UNSIGNED` | | Không | Số lượng. |
| `usage_instructions` | `VARCHAR(255)` | | Không | Cách dùng. |

## otp_challenges (V2)

Một mã OTP gửi đến số điện thoại. Không có khóa ngoại. Luồng xử lý: **TBD**.

| Cột | Kiểu | Khóa | Null | Ý nghĩa |
| --- | --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | PK | Không | Khóa chính, do database cấp. |
| `phone` | `VARCHAR(20)` | | Không | Số nhận mã. |
| `otp_code` | `CHAR(6)` | | Không | Mã 6 ký tự. |
| `expires_at` | `DATETIME` | | Không | Thời điểm mã hết hạn. |
| `is_verified` | `BOOLEAN` | | Không | Mã đã được xác thực chưa. |
| `verification_token` | `CHAR(64)` | | Có | Token gắn với lần xác thực. Cách dùng: **TBD**. |
| `is_token_used` | `BOOLEAN` | | Không | Token đã dùng chưa. |
| `created_at` | `DATETIME` | | Không | Thời điểm tạo dòng. |

## Câu hỏi còn mở

| Chủ đề | Câu hỏi |
| --- | --- |
| Thao tác admin | Thao tác nào thu hồi phiên? |
| Mật khẩu | Xác nhận dùng thuật toán băm chậm thay cho SHA-256 thuần. |
| Phiên đăng nhập | Xác nhận 7 ngày, và 30 ngày nếu chọn “Duy trì đăng nhập”. |
| Cookie | Có chuyển token sang cookie không? Code hiện tại dùng header. |
| OTP (V2) | Các cột token xác thực hoạt động thế nào? |
