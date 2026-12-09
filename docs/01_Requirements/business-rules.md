# Quy tắc nghiệp vụ Sprint 1 (theo DEV-76)

> **Trạng thái:** DRAFT | **Cập nhật:** 2026-12-09 | **Chủ sở hữu:** Khoa

Nguồn: Google Sheet "Medicare All in One", tab BE & QA ROLES, mục 7 (v0.4, chưa ai ký) và BE handoff ([api-design-final.md](../02_Architecture_and_Contracts/api-design-final.md)).
BE có quyền quyết định về hợp đồng API. Các điểm còn mâu thuẫn nằm trong [open-conflicts.md](../02_Architecture_and_Contracts/open-conflicts.md); mã trong ngoặc (B3, D1, ...) trỏ tới file đó.
Phạm vi MVP và quy tắc dữ liệu đơn giản: xem [validation-rules.md](./validation-rules.md). Không dùng Zod: nhóm tự viết validation và transformation.

Nhãn trạng thái: CONFIRMED (đã chốt), PROPOSED (đề xuất, chờ nhóm), PENDING (chưa quyết định).

## Tài khoản và xác thực

| Chủ đề | Quy tắc | Trạng thái |
| --- | --- | --- |
| Đăng ký Patient | Bằng số điện thoại đã xác minh OTP. Gồm `fullName`, `phone`, `email?`, `password`, `dob`, `gender`, `verificationToken`. Số điện thoại không được trùng | Chờ PO duyệt phạm vi (B3) |
| Xác minh OTP | 6 chữ số, hiệu lực 5 phút, dùng một lần. Yêu cầu OTP mới thì OTP và xác minh cũ vô hiệu | Chờ PO duyệt (B3) |
| Verification Token | Cấp sau khi xác minh OTP, gắn với số điện thoại, hết hạn cùng OTP Challenge, dùng một lần để đăng ký | Chờ PO duyệt (B3) |
| Đăng nhập | Bằng `phone` và `password`. Sai thông tin trả 401 `INVALID_CREDENTIALS`. Thành công tạo Session | Trường đăng nhập chờ chốt (B2) |
| Session | API cần xác thực dùng Session. Không hợp lệ trả 401 `UNAUTHORIZED` | Cookie hay Bearer chờ chốt (B1) |
| Đăng xuất | Hủy Session hiện tại | CONFIRMED (theo BE) |

## Bác sĩ, lịch và khung giờ

| Chủ đề | Quy tắc | Trạng thái |
| --- | --- | --- |
| Xem bác sĩ | Danh sách, chi tiết, tìm kiếm, lọc; có danh sách chuyên khoa và bệnh viện. Mặc định chỉ bác sĩ `ACTIVE`. Tìm không phân biệt hoa thường, theo tên | PROPOSED |
| Yêu cầu đăng nhập | Xem bác sĩ và khung giờ cần đăng nhập (401 nếu chưa) | Chờ chốt (B4) |
| Lịch và khung giờ | Truy vấn lịch làm việc, chi tiết lịch, khung giờ còn trống. Loại bỏ lịch và khung giờ trong quá khứ | PROPOSED |
| Quy tắc lịch | Một bác sĩ không có hai lịch trong cùng ngày; khung giờ không chồng lấn; `capacity` lớn hơn 0; giờ bắt đầu trước giờ kết thúc; lịch nghỉ không có khung giờ đặt khám | PROPOSED |

## Đặt lịch

| Chủ đề | Quy tắc | Trạng thái |
| --- | --- | --- |
| Dữ liệu gửi | `doctorId`, `scheduleId`, `slotId`, `reason`, `patientName`, `patientDob`, `patientGender`, `patientPhone?`. `patientId` lấy từ Session, không nhận từ client | Chờ chốt payload (C3) |
| Người đặt và người khám | Tài khoản có thể đặt cho chính mình hoặc người khác. Thông tin người khám lưu trong Appointment; MVP không dùng `PatientProfile` | PROPOSED |
| Trạng thái | Tạo ở `PENDING`, chuyển ngay sang `CONFIRMED` khi đủ điều kiện. Các trạng thái khác: `CANCELLED`, `COMPLETED`, `REJECTED` | Theo BE (C6) |
| Sức chứa | `bookedCount` tính từ Appointment `PENDING` hoặc `CONFIRMED`. Không vượt `capacity`. Kiểm tra lại sức chứa trước khi đặt | Theo BE (C7) |
| Thời hạn | Đặt trong vòng 7 ngày; không đặt lịch trong quá khứ | PROPOSED (D1) |
| Trùng giờ của bệnh nhân | Cho phép bệnh nhân đặt các lịch trùng khung giờ nhau | Theo BE handoff |
| Thông báo | Tạo thông báo sau khi đặt, hủy hoặc đổi bác sĩ thành công. Lỗi thông báo không làm hỏng lịch hẹn | PROPOSED; `type`, `channel` chưa chốt (D3) |

## Hủy, đổi bác sĩ, thông báo

| Chủ đề | Quy tắc | Trạng thái |
| --- | --- | --- |
| Hủy lịch | Chỉ chủ lịch hủy được; chỉ khi `PENDING` hoặc `CONFIRMED`; phải trước giờ khám ít nhất 24 giờ; giải phóng sức chứa | Ngoài Sprint 1 theo quyết định hiện tại (D1) |
| Xem lịch hẹn | Xem chi tiết và danh sách lịch hẹn của mình | Ngoài Sprint 1 (MVP-04) |
| Đổi bác sĩ | Tìm bác sĩ `ACTIVE` thay thế, ưu tiên cùng chuyên khoa, khung giờ tương thích còn chỗ. Không tìm thấy trả `ALTERNATIVE_DOCTOR_NOT_FOUND`. Thất bại thì không sửa lịch gốc | Ngoài Sprint 1 (D1) |
| Thông báo (xem, đánh dấu đã đọc) | Chỉ xem được thông báo của mình | Ngoài Sprint 1 (D1) |

## Dữ liệu và phạm vi

- Dữ liệu Sprint 1: Mock Data / in-memory qua Mock Repository; mất khi khởi động lại server. MySQL dự kiến Sprint 2, chưa chốt (A4).
- Ngoài MVP: `PatientProfile`, hồ sơ bệnh án, đơn thuốc, kết quả xét nghiệm, thanh toán, hóa đơn, Payment Gateway.
- Tính nhất quán: ID duy nhất; Appointment tham chiếu Patient, Doctor, Hospital, Schedule, Slot hợp lệ; `createdAt` bất biến; thao tác thất bại không trả `success: true`.
