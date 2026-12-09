# Quy tắc kiểm tra dữ liệu (validation)

> **Trạng thái:** DRAFT | **Cập nhật:** 2026-12-09 | **Chủ sở hữu:** Khoa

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

## Sau MVP (ý tưởng, chưa áp dụng)

- Số điện thoại: kiểm tra đầu số nhà mạng Việt Nam (Viettel 086, 096, 097, 098, 03x; VinaPhone 088, 091, 094, 08x; MobiFone 089, 090, 093, 07x; Vietnamobile 092, 056, 058; Gmobile 099, 059; Wintel 055); chỉ cho nhập chữ số; câu hỏi mở về chọn vùng 84.
- Họ tên: từ chối emoji, ký tự không thuộc hệ Latin, ký tự đặc biệt.
- Email: giới hạn độ dài; chặn các TLD hay bị lạm dụng (.xyz, .top, .click, .loan, .tk, ...).
- Mật khẩu: 8 đến 15 ký tự, có chữ hoa, chữ thường, số, ký tự đặc biệt; không chứa số điện thoại hoặc ngày sinh; không dùng dãy số phổ biến (12345678, 113, 115); có ô xác nhận mật khẩu.
- Quên mật khẩu và luồng reset.

## Việc cần chốt

- Nhãn trường đăng nhập: `phone` hay `identifier` (xem [open-conflicts.md](../02_Architecture_and_Contracts/open-conflicts.md), mục B2).
- Khoảng độ dài họ tên cho MVP.
