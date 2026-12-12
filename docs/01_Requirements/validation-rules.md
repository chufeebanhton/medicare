# Quy tắc kiểm tra dữ liệu (validation)

> **Trạng thái:** DRAFT | **Cập nhật:** 2026-12-13 | **Chủ sở hữu:** Khoa

Nhóm tự viết validation và transformation bằng tay (không dùng Zod hay thư viện validation) để học.
Nguồn: tài liệu "PA ( Tuấn )" (Google Doc) và API Contracts v1.0. Các quy tắc dưới đây chỉ là đề xuất, chưa phải quy tắc cứng.

## Quy tắc cho MVP (đơn giản)

Mọi chuỗi: `trim()` đầu và cuối trước khi kiểm tra.

| Trường | Quy tắc MVP |
| --- | --- |
| Họ tên | Bắt buộc, không rỗng. Độ dài 2 đến 80 ký tự (giá trị của v1.0; chờ xác nhận) |
| Số điện thoại | Bắt buộc. Lưu dạng chuỗi (giữ số 0 đầu). Đủ 10 chữ số, bắt đầu bằng 0 |
| Mật khẩu | Bắt buộc, không rỗng sau `trim()` |
| Email | Không bắt buộc. Nếu có thì dạng `ten@mien.xx`, và duy nhất |
| Ghi chú / lý do khám | Chuỗi thuần; hiển thị bằng `textContent`, không dùng `innerHTML` |
| Đặt lịch | Không đặt trùng một khung giờ đã có người đặt |

## Đăng ký hiện tại trong server

Các quy tắc dưới đây mô tả phần mở rộng hiện tại của `POST /api/v1/auth/register`, không thay thế BE handoff. Handoff đang mô tả đăng ký bằng `phone`, `dob` và `verificationToken`; quyết định B3 lại ghi đăng ký/OTP ngoài Sprint 1. Vì vậy đây là lựa chọn triển khai trên nhánh hiện tại, cần API owner xác nhận trước khi coi là contract sản phẩm.

| Trường | Bắt buộc | Quy tắc đang triển khai |
| --- | --- | --- |
| `phoneNumber` | Có | Trim; đúng 10 chữ số và bắt đầu bằng `0`; không trùng với account khác. |
| `gender` | Có | Trim; chỉ nhận `MALE`, `FEMALE` hoặc `OTHER` theo Common Contract. |
| `dateOfBirth` | Có | Trim; ngày lịch hợp lệ theo `YYYY-MM-DD`; không ở tương lai. |

Luồng hiện tại vẫn yêu cầu `email` cùng `fullName` và `password`, chưa có OTP. Email và số điện thoại trùng trả `409`; in-memory adapter kiểm tra tính duy nhất ngay trong thao tác tạo account để xử lý request cạnh tranh. SQL adapter sau này cần unique constraint và ánh xạ duplicate tương ứng về `409`. Password đăng ký hiện tối thiểu 8 ký tự theo schema server.

Form client hiện có các giá trị `male`, `female`, `lgbt` và chưa gọi API; chúng chưa khớp enum server `MALE`, `FEMALE`, `OTHER`. Cần thống nhất ánh xạ/nhãn trước khi kết nối form với endpoint.

## Sau MVP (ý tưởng, chưa áp dụng)

- Số điện thoại: kiểm tra đầu số nhà mạng Việt Nam (Viettel 086, 096, 097, 098, 03x; VinaPhone 088, 091, 094, 08x; MobiFone 089, 090, 093, 07x; Vietnamobile 092, 056, 058; Gmobile 099, 059; Wintel 055); chỉ cho nhập chữ số; câu hỏi mở về chọn vùng 84.
- Họ tên: từ chối emoji, ký tự không thuộc hệ Latin, ký tự đặc biệt.
- Email: giới hạn độ dài; chặn các TLD hay bị lạm dụng (.xyz, .top, .click, .loan, .tk, ...).
- Mật khẩu: 8 đến 15 ký tự, có chữ hoa, chữ thường, số, ký tự đặc biệt; không chứa số điện thoại hoặc ngày sinh; không dùng dãy số phổ biến (12345678, 113, 115); có ô xác nhận mật khẩu.
- Quên mật khẩu và luồng reset.

## Việc cần chốt

- Nhãn trường đăng nhập: `phone` hay `identifier` (xem [open-conflicts.md](../02_Architecture_and_Contracts/open-conflicts.md), mục B2).
- Khoảng độ dài họ tên cho MVP.
