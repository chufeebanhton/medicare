# Đặc tả giao diện Frontend (MVP)

> **Trạng thái:** DRAFT | **Cập nhật:** 2026-12-09 | **Chủ sở hữu:** Ly

Đặt tên: xem `docs/05_Operations/naming-conventions.md`.

Nội dung lấy từ `DESIGN.md`, bản đặc tả selector v1.0 (QA) và thiết kế Figma "VTC". Nhóm sẽ rà lại sau buổi review.

## Nguồn

- Giá trị trực quan (màu, font, bo góc, khoảng cách): [DESIGN.md](../../DESIGN.md). Các mục `[TBD]` chờ UI/UX (Lộc); không tự đặt giá trị.
- Thiết kế gốc: Figma file "VTC" (UI/UX giữ).
- Tài liệu này giữ phần hành vi: màn hình, trạng thái, `id` và `data-testid`.

## Quy tắc chung

- Bố cục 2 vùng: `aside` (điều hướng) và `main`.
- Tách file: `index.html`, `src/styles/*.css`, `src/**/*.ts`. Đặt tên CSS class và các tên khác: xem `docs/05_Operations/naming-conventions.md` (CSS chỉ kebab-case, ví dụ `.doctor-card`).
- Dữ liệu người dùng (tên, ghi chú) chỉ gán bằng `textContent`, không dùng `innerHTML`.
- Không đổi tên `id` / `data-testid`: Playwright dùng chúng. Muốn đổi phải báo QA.
- Giao diện tiếng Việt. Không thêm màn hình ngoài 4 bước.

## Màn hình

| Bước | Màn hình | Phạm vi |
| --- | --- | --- |
| 1 | Đăng nhập, Đăng ký, popup thất bại | MVP-01 (tùy chọn); đăng ký chờ PO duyệt |
| 2 | Danh sách bác sĩ, tìm kiếm, lọc | MVP-02 |
| 3 | Chọn ngày, khung giờ, nhập thông tin bệnh nhân | MVP-03 |
| 4 | Xác nhận đặt lịch, modal thông báo | MVP-03 |

Xem hủy lịch (MVP-04) không thuộc Sprint 1.

## Trạng thái bắt buộc cho mỗi màn hình

Mặc định · Trống (không có bác sĩ hoặc khung giờ phù hợp) · Lỗi nhập liệu (`#error-banner`) · Thành công (bảng xác nhận).

## Selector (`id` và `data-testid` giống nhau)

| Bước | Thành phần | Giá trị | Ghi chú |
| --- | --- | --- | --- |
| 1 | Ô tài khoản | `login-identifier-input` | Tên có thể đổi theo quyết định `phone`/`identifier` |
| 1 | Ô mật khẩu | `login-password-input` | `type="password"` |
| 1 | Nút đăng nhập | `login-submit-btn` | Thành công sang Bước 2 |
| 2 | Tìm kiếm | `doctor-search-input` | Lọc theo tên |
| 2 | Lọc chuyên khoa | `specialty-filter-select` | `<select>`, mặc định "Tất cả" |
| 2 | Lọc bệnh viện | `hospital-filter-select` | `<select>`, mặc định "Tất cả" |
| 2 | Danh sách | `doctor-list` | Chứa các `.doctor-card` |
| 2 | Thẻ bác sĩ | `doctor-card-{id}` | VD `doctor-card-DOC-01` |
| 2 | Nút chọn | `select-doctor-btn-{id}` | Mở Bước 3 |
| 3 | Ngày khám | `booking-date-input` | `type="date"` |
| 3 | Khung giờ | `slot-btn-{time}` | VD `slot-btn-09-00`; `disabled` nếu đã đặt |
| 3 | Họ tên | `patient-name-input` | Bắt buộc |
| 3 | Số điện thoại | `patient-phone-input` | Bắt buộc, xem [validation-rules.md](../01_Requirements/validation-rules.md) |
| 3 | Ghi chú | `booking-note-input` | `<textarea>`, tùy chọn |
| 3 | Xác nhận | `submit-booking-btn` | Gửi yêu cầu đặt lịch |
| 4 | Khung xác nhận | `confirmation-panel` | Hiện khi thành công |
| 4 | Mã lịch hẹn | `confirmation-appointment-id` | `APT-xxx` (chuỗi) |
| 4 | Ghi chú | `confirmation-note-text` | `textContent` |
| Chung | Banner lỗi | `error-banner` | Lỗi nhập liệu hoặc khung giờ đã đặt |

Khung giờ đã đặt phải nhận ra được không chỉ bằng màu (ví dụ nhãn hoặc biểu tượng).

## Phụ thuộc vào quyết định BE (đang mở)

Xem [open-conflicts.md](../02_Architecture_and_Contracts/open-conflicts.md). Ảnh hưởng đến FE:

- Trường đăng nhập: `phone` hay `identifier` (B2) và cách lưu phiên (Cookie hay Bearer, B1).
- Dữ liệu đặt lịch: BE cần `scheduleId`, `slotId`, `reason`, ngày sinh và giới tính người khám (C3). Form Bước 3 có thể cần thêm trường.
- Định dạng giờ và ID khung giờ ảnh hưởng `slot-btn-{time}` (C4).
- Mã lỗi hiển thị trên `#error-banner` (C2), gồm việc `SLOT_TAKEN` còn dùng hay không.
- Endpoint có phiên bản: `/api/v1/...`.

## Thay đổi so với spec v1.0

Các điểm dưới đây đã đổi so với bản đặc tả selector v1.0. Điểm đánh dấu `[OPEN]` chưa chốt.

- Sprint 1 chỉ có đăng nhập, trường là `identifier` (email hoặc số điện thoại) cùng `password`. Không có đăng ký và OTP.
- Phiên đăng nhập dùng cookie: mọi request gọi API có `credentials: 'include'`.
- Đường dẫn API có phiên bản `/api/v1/...`.
- Response theo envelope `{success: true, data}` hoặc `{success: false, error: {code, message}}`.
- Id lịch hẹn là chuỗi dạng `APT-xxx`.
- `patient-phone-input`: `[OPEN]`. ERD không có số điện thoại người khám; chờ Nguyên, Khoa và Lộc chốt (bỏ hay để tùy chọn).
- Quy tắc email, số điện thoại, mật khẩu chỉ là quy tắc mềm trong MVP (xem [validation-rules.md](../01_Requirements/validation-rules.md)).
- Figma vẫn còn các màn Đăng ký. Chỉ làm màn Đăng nhập trong Sprint 1.
- Các tham chiếu `MOCK_DOCTORS` và `createAppointment()` trong spec v1.0 đã cũ: client gọi API qua HTTP.
- Màu chính: `#0A7385` (DESIGN.md) hay `#0B4A57` (spec UI v1.0): `[OPEN]`, Lộc quyết định.
