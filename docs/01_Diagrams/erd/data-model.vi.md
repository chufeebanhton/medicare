# Mô hình dữ liệu MediCare

[English](data-model.md) · Tiếng Việt

> [!IMPORTANT]
> **Bản nháp.** Nguyên (BE) và Tuấn (lead) chưa duyệt; schema có thể còn thay đổi.

## Tóm tắt

- **14 bảng:** 9 bảng được code trong MVP, 5 bảng được thiết kế cho V2.
- **Một bảng đăng nhập:** `users`. Bệnh nhân và bác sĩ là hồ sơ gắn với bảng này.
- **Luồng đặt lịch:** bác sĩ → `schedules` (mỗi ngày một dòng) → `time_slots` (30 phút) → `appointments`.
- **Mỗi khung giờ chỉ có một lịch hẹn còn hiệu lực.** Database đảm bảo quy tắc này.
- **Mới:** cột `sessions.revoked_at`, thêm theo yêu cầu của leader.

Danh sách đầy đủ các cột ở [từ điển dữ liệu](data-dictionary.vi.md).

## Sơ đồ

![MediCare ERD v2: 9 bảng MVP và 5 bảng V2](medicare-erd-v2.svg)

Đọc nhãn trên mỗi đường nối từ phía "một" sang phía "nhiều". Ví dụ: một bệnh nhân đặt nhiều lịch hẹn. Bảng viền đứt màu xám thuộc V2.

## Các bảng

### Tài khoản và truy cập

| Bảng | Một dòng là | Cần nhớ |
| --- | --- | --- |
| `users` | một tài khoản đăng nhập | `phone` bắt buộc và không trùng. `email` không bắt buộc, không trùng. Họ tên, ngày sinh, giới tính của mọi vai trò nằm ở đây. |
| `sessions` | một thiết bị đang đăng nhập | Xem [Phiên đăng nhập](#phiên-đăng-nhập). |
| `otp_challenges` (V2) | một mã OTP gửi đến số điện thoại | Chưa làm trong MVP. |

### Con người

| Bảng | Một dòng là | Cần nhớ |
| --- | --- | --- |
| `patients` | hồ sơ một bệnh nhân | Mỗi user bệnh nhân có đúng một hồ sơ. |
| `doctors` | hồ sơ công khai của một bác sĩ | Có một chuyên khoa và một bệnh viện. Bác sĩ nào cũng có dòng trong `users`. Trong MVP, bác sĩ chưa đăng nhập được. |

### Danh mục (dữ liệu seed)

| Bảng | Một dòng là | Cần nhớ |
| --- | --- | --- |
| `specialties` | một chuyên khoa | Tên không trùng. |
| `hospitals` | một cơ sở khám | Tên không trùng. |

### Đặt lịch

| Bảng | Một dòng là | Cần nhớ |
| --- | --- | --- |
| `schedules` | một ngày làm việc của bác sĩ | Mỗi bác sĩ một dòng cho mỗi ngày. Ngày `OFF` không có khung giờ. |
| `time_slots` | một khung giờ 30 phút | Bắt đầu ở phút 00 hoặc 30. Ngày lấy từ `schedules`. |
| `appointments` | một lần đặt một khung giờ | `fee` và `hospital_id` được chép lại lúc đặt. |

### Hồ sơ khám (V2)

| Bảng | Một dòng là | Cần nhớ |
| --- | --- | --- |
| `medical_records` | kết quả một lần khám | Mỗi lịch hẹn tối đa một dòng. |
| `lab_results` | một kết quả xét nghiệm | Một lịch hẹn có nhiều dòng. Giá trị lưu dạng chữ. |
| `prescriptions` | một đơn thuốc | Danh sách thuốc nằm ở `prescription_items`. |
| `prescription_items` | một dòng thuốc | Tên thuốc nhập tự do. |

## Phiên đăng nhập

| Cột | Kiểu | Ý nghĩa |
| --- | --- | --- |
| `id` | `CHAR(64)` | Token ngẫu nhiên. Client gửi trong header `Authorization: Bearer`, kèm header `user_id`. Cookie: **TBD**. |
| `user_id` | `INT` | Chủ của phiên. Xóa user thì phiên bị xóa theo. |
| `expires_at` | `DATETIME` | Thời điểm đăng nhập hết hạn. |
| `revoked_at` **(mới)** | `DATETIME NULL` | Thời điểm phiên bị thu hồi. `NULL` nghĩa là chưa bị thu hồi. |
| `created_at` | `DATETIME` | Thời điểm tạo phiên. |

Phiên chỉ hợp lệ khi `revoked_at IS NULL` và `expires_at` còn ở tương lai. Một người dùng có thể có nhiều phiên hợp lệ, mỗi thiết bị một phiên.

Các thao tác ghi `revoked_at`:

| Thao tác | Phiên bị thu hồi |
| --- | --- |
| Đăng xuất | Phiên hiện tại |
| Đổi mật khẩu | Mọi phiên của người dùng, kể cả phiên hiện tại |
| Thao tác của admin | Chưa quyết định |

### Thời lượng phiên

"Duy trì đăng nhập" là tính năng bắt buộc.

| Kiểu đăng nhập | Thời lượng (đề xuất) |
| --- | --- |
| Thường | 7 ngày |
| "Duy trì đăng nhập" | 30 ngày |

Code hiện tại dùng 15 phút. NIST SP 800-63B-4 khuyến nghị đăng nhập chỉ bằng mật khẩu kéo dài [tối đa 30 ngày](https://pages.nist.gov/800-63-4/sp800-63b/aal/).

## Mật khẩu

Mật khẩu được băm bằng `scrypt`, có sẵn trong Node. Không dùng SHA-256 thuần cho mật khẩu, vì thuật toán này [băm quá nhanh nên dễ bị dò](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html).

| Thành phần | Giá trị |
| --- | --- |
| Lưu trong `password_hash` | `saltHex:keyHex` |
| Salt | 16 byte ngẫu nhiên cho mỗi người dùng, truyền vào `scrypt` dưới dạng chuỗi hex |
| Độ dài khóa | 64 byte |

## Quyền đọc hồ sơ khám (V2)

- Bệnh nhân đọc được hồ sơ của mình.
- Bác sĩ của lịch hẹn đó đọc được hồ sơ.
- Hồ sơ được lưu vĩnh viễn.

> [!IMPORTANT]
> Dữ liệu sức khỏe là dữ liệu cá nhân nhạy cảm. Trước khi có bệnh nhân thật, cần đối chiếu việc "lưu vĩnh viễn" với Luật Bảo vệ dữ liệu cá nhân (hiệu lực từ 01/01/2026).

## Quy tắc đặt lịch

### Một lịch hẹn còn hiệu lực cho mỗi khung giờ

`appointments.active_slot_id` là cột do database tự tính. Cột này bằng `time_slot_id` khi trạng thái là `PENDING` hoặc `CONFIRMED`, còn lại là `NULL`. Cột có chỉ mục unique, nên lần đặt thứ hai sẽ lỗi. API trả về `409 SLOT_TAKEN`.

```sql
active_slot_id INT UNSIGNED AS (
  CASE WHEN status IN ('PENDING','CONFIRMED') THEN time_slot_id END
) VIRTUAL,
UNIQUE KEY uq_active_slot (active_slot_id)
```

### Trạng thái và đổi lịch

- Trạng thái: `PENDING`, `CONFIRMED`, `CANCELLED`, `COMPLETED`, `REJECTED`.
- MVP tạo lịch hẹn ở trạng thái `CONFIRMED` ngay.
- Đổi lịch: hủy dòng cũ và tạo dòng mới. `rescheduled_from_id` trỏ về dòng cũ.

### Hủy lịch

Chỉ bệnh nhân được hủy, chậm nhất 30 phút trước giờ bắt đầu.

### Ai đổi trạng thái

Bác sĩ chuyển sang `COMPLETED` và `REJECTED`. Đăng nhập cho bác sĩ đang ở backlog, nên trong MVP lịch hẹn chỉ ở trạng thái `CONFIRMED` hoặc `CANCELLED`.

### Quy tắc do service kiểm tra

Database không kiểm tra các quy tắc sau:

- Chỉ đặt khi lịch làm việc là `WORKING` và bác sĩ là `ACTIVE`.
- Không đặt khung giờ đã qua.
- Một bệnh nhân không được giữ hai lịch hẹn còn hiệu lực cùng giờ bắt đầu. Dùng transaction và row lock.

Ngày không có `schedules` thì không có khung giờ. Thủ tục `top_up(start_day, 92)` tạo lịch và khung giờ cho hôm nay và 92 ngày tiếp theo. Event của database gọi hằng ngày, và Node gọi khi khởi động.

## Giá trị không lưu

Lịch sắp tới, bác sĩ đã khám, lần khám gần nhất, khung giờ trống gần nhất, số năm kinh nghiệm, bác sĩ và ngày của một lịch hẹn đều được truy vấn.

## Quy ước database

- Engine: MariaDB 10.2+ hoặc MySQL 8.0.16+.
- Khóa chính là `INT UNSIGNED AUTO_INCREMENT`. Ngoại lệ là `sessions.id`.
- Mọi khóa ngoại dùng `ON DELETE RESTRICT`, trừ `sessions.user_id` (`CASCADE`).
- Mọi endpoint phải kiểm tra bản ghi có thuộc về người dùng hay không.

## Vấn đề thiết kế còn mở

| Vấn đề | Hậu quả | Cách sửa gợi ý |
| --- | --- | --- |
| `appointments.rescheduled_from_id` không có unique key. | Một lịch hẹn có thể bị thay thế hai lần. | Thêm unique key, hoặc kiểm tra ở service. |
| MySQL cũ hơn 8.0.16 bỏ qua ràng buộc `CHECK`. | `chk_grid` không có tác dụng, khung giờ có thể bắt đầu ở phút bất kỳ. | Yêu cầu MariaDB 10.2.1+ hoặc MySQL 8.0.16+, hoặc kiểm tra ở service. |
