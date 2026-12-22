# Mô hình dữ liệu MediCare

[English](README.md) · **Tiếng Việt**

Thiết kế cơ sở dữ liệu của MediCare: 14 bảng, trong đó 9 bảng thuộc MVP và 5 bảng thuộc V2.

> [!IMPORTANT]
> **Bản nháp.** Nguyên (BE) và Tuấn (lead) chưa duyệt; schema có thể còn thay đổi.

## Các file

| File | Nội dung |
| --- | --- |
| [data-model.vi.md](data-model.vi.md) | Tổng quan: sơ đồ, nhóm bảng, phiên đăng nhập, mật khẩu và quy tắc đặt lịch |
| [data-dictionary.vi.md](data-dictionary.vi.md) | Mọi cột của mọi bảng |
| [medicare-erd-v2.svg](medicare-erd-v2.svg) | Riêng sơ đồ |
| [medicare-erd-v2.drawio](medicare-erd-v2.drawio) | File nguồn của sơ đồ. Sửa file này, rồi xuất lại SVG |
| [erd-design-rules.md](erd-design-rules.md) | Quy tắc trình bày khi vẽ sơ đồ (tiếng Anh) |

Mới vào dự án? Đọc phần tổng quan trước. Cần tra một cột thì dùng từ điển dữ liệu.

## Câu hỏi còn mở

Một số quy tắc chưa được quyết định. Xem [danh sách câu hỏi còn mở](data-dictionary.vi.md#câu-hỏi-còn-mở) và [vấn đề thiết kế còn mở](data-model.vi.md#vấn-đề-thiết-kế-còn-mở).

## Khi cập nhật

- Khi đổi bảng hoặc cột, cập nhật sơ đồ, phần tổng quan và từ điển dữ liệu.
- Sửa tương tự ở các file tiếng Anh.
- Giữ mọi file trong cùng thư mục này, vì liên kết và ảnh dùng đường dẫn tương đối.
