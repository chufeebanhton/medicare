# Quy ước viết Markdown (kiểu GitHub)

> **Trạng thái:** DRAFT | **Cập nhật:** 2026-12-09 | **Chủ sở hữu:** Vỹ

Áp dụng cho mọi file `.md` trong repo (`README.md`, `AGENTS.md`, `DESIGN.md`, `docs/`).
Chuẩn: GitHub Flavored Markdown (GFM), để file hiển thị đúng trên GitHub, VS Code và Copilot. Không dùng cú pháp riêng của Obsidian (`[[wikilink]]`, `![[embed]]`, `> [!note]+` gập được, `%%ghi chú%%`).

## Cấu trúc

- Mỗi file có đúng 1 tiêu đề `#` ở đầu. Các mục dùng `##`, `###`; không nhảy cấp (không từ `##` sang `####`).
- Sau tiêu đề `#` ghi đúng một dòng trạng thái theo mục [Status line](#status-line) bên dưới.
- Một dòng trống giữa các khối (tiêu đề, đoạn, danh sách, bảng, khối code). Không để nhiều dòng trống liên tiếp.
- Cuối file có đúng một ký tự xuống dòng.

## Liên kết và ảnh

- Dùng liên kết tương đối chuẩn: `[open-conflicts.md](./open-conflicts.md)`, `[DESIGN.md](../../DESIGN.md)`. Không dùng wikilink.
- Chỉ liên kết tới thư mục hoặc tên file ổn định. Tên file có phiên bản hay đổi, ưu tiên liên kết tới thư mục.
- Liên kết ngoài viết dạng `[chữ mô tả](https://...)`, không dán URL trần giữa câu.
- Ảnh: `![Mô tả ngắn](./diagrams/ten-anh.png)`. Luôn có chữ mô tả (alt text). Đặt ảnh trong thư mục `diagrams/` hoặc `images/` cạnh tài liệu.

## Danh sách và bảng

- Danh sách gạch đầu dòng dùng `-`, thụt 2 dấu cách khi lồng nhau. Danh sách đánh số dùng `1.`.
- Việc cần làm dùng task list của GitHub: `- [ ] việc chưa xong`, `- [x] việc đã xong`.
- Bảng dùng cú pháp GFM với dòng phân cách `| --- | --- |`. Mỗi bảng có dòng tiêu đề. Giữ bảng gọn, không nhồi đoạn dài trong ô; cần dài thì chuyển thành danh sách.
- Nhấn mạnh: `**đậm**` cho ý chính, `*nghiêng*` ít dùng. Không dùng `__` hay `_` để thay.

## Khối code và tên kỹ thuật

- Tên file, thư mục, hàm, biến, mã lỗi, `data-testid`, lệnh ngắn: đặt trong dấu `` ` ``.
- Khối code nhiều dòng dùng rào ba dấu huyền kèm ngôn ngữ: `ts`, `json`, `powershell`, `bash`, `markdown`, `text`. Mỗi lệnh chạy riêng đặt trong khối riêng.
- Sơ đồ có thể dùng khối ` ```mermaid ` (GitHub tự vẽ). Sơ đồ draw.io xuất ra PNG, kèm file nguồn nếu có.

## Ghi chú nổi bật (alert của GitHub)

Dùng tiết kiệm, tối đa vài lần mỗi file:

```markdown
> [!NOTE]
> Thông tin bổ sung hữu ích.

> [!WARNING]
> Điều dễ gây lỗi hoặc mất dữ liệu.
```

Các loại hợp lệ: `NOTE`, `TIP`, `IMPORTANT`, `WARNING`, `CAUTION`. Chữ loại phải viết hoa.

## Ngôn ngữ và đặt tên

- Văn xuôi tiếng Việt. Giữ nguyên tiếng Anh cho định danh kỹ thuật (`client/`, `server/`, `SLOT_TAKEN`, tên nhánh, kiểu commit).
- Tên file, thư mục, hàm và mọi thứ cần đặt tên: xem [naming-conventions.md](./naming-conventions.md).
- Mỗi chủ đề một file hiện hành trong mỗi thư mục. Bản cũ để ở `docs/archive/`.

## Status line

Mọi file `.md` trong `docs/` có đúng một dòng trạng thái, ngay sau tiêu đề `#`:

```markdown
> **Trạng thái:** DRAFT | **Cập nhật:** YYYY-MM-DD | **Chủ sở hữu:** <tên>
```

Năm trạng thái:

| Trạng thái | Ý nghĩa |
| --- | --- |
| `DRAFT` | Bản nháp, chưa ai xác nhận |
| `REVIEW` | Đang chờ người chủ sở hữu hoặc nhóm duyệt |
| `APPROVED` | Đã được duyệt, dùng làm chuẩn |
| `STALE` | Nghi đã cũ so với code hoặc quyết định mới; chưa được cập nhật |
| `SUPERSEDED` | Đã được tài liệu khác thay thế; chuyển vào `docs/archive/` |

Một tài liệu đáng nghi khi `Cập nhật` cũ hơn 14 ngày trong lúc đang chạy sprint, hoặc khi code hay hợp đồng mà nó mô tả đã đổi sau ngày đó.

## Tuỳ chọn: kiểm tra tự động

Có thể dùng Prettier (`npx prettier --check "**/*.md"`) hoặc markdownlint để kiểm tra kiểu. Cả hai là dependency/công cụ mới, nên cần PO/SM đồng ý trước khi thêm vào `package.json` hoặc CI.
