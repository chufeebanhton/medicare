# Hợp đồng API Medicare

File `openapi.yaml` là thỏa thuận chung giữa FE và BE: gọi API nào, gửi gì, nhận gì.
**Code phải khớp với file này.** Thấy lệch thì báo lại và sửa qua Pull Request.

## 1. Cách xem

**Trên VS Code** (khuyên dùng): cài 2 extension rồi mở `openapi.yaml`.

- **OpenAPI (Swagger) Editor** (42Crunch): xem trước, gợi ý, báo lỗi
- **YAML** (Red Hat): bắt lỗi thụt lề

Mở Command Palette (`Cmd+Shift+P` hoặc `Ctrl+Shift+P`), gõ `OpenAPI` và chọn lệnh xem trước.

**Trên web:** dán nội dung file vào <https://editor.swagger.io>.

## 2. Cách đọc

| Phần | Ý nghĩa |
| --- | --- |
| `servers` | Địa chỉ gốc, đã gồm `/api/v1` |
| `paths` | Danh sách API |
| `parameters` | Tham số trên URL |
| `requestBody` | Dữ liệu gửi lên |
| `responses` | Kết quả trả về theo từng mã trạng thái |
| `components/schemas` | Cấu trúc dữ liệu dùng chung |
| `security` | API cần đăng nhập. `security: []` là API công khai |

**FE:** gọi bằng đường dẫn tương đối, ví dụ `fetch("/api/v1/doctors?page=1&limit=10")`.
Cookie `session` được trình duyệt tự gửi kèm.

**BE:** tên trường, kiểu dữ liệu và mã trạng thái phải đúng như hợp đồng.

## 3. Muốn sửa hợp đồng

> ⚠️ **Không sửa trực tiếp trên nhánh `main`.**
> Luôn tạo nhánh mới và mở Pull Request để mọi người cùng đồng bộ.

```bash
git switch main
git pull
git switch -c docs/api-ten-thay-doi

# sửa openapi.yaml, rồi:
git add openapi.yaml      # sửa đúng đường dẫn nếu file nằm trong thư mục khác
git commit -m "docs(api): mô tả thay đổi"
git push -u origin docs/api-ten-thay-doi
```

Sau đó lên GitHub, bấm **Compare & pull request**.

Trong mô tả PR ghi rõ:

- API nào thay đổi
- Vì sao thay đổi
- Có làm hỏng code đang chạy không (đổi tên, xóa trường, đổi kiểu)
- FE hay BE cần làm gì

**Chỉ merge khi cả FE và BE đã đồng ý.** Merge xong, mọi người `git pull` để lấy bản mới.

## 4. Quy tắc khi viết

- Đường dẫn trong `paths` **không** ghi lại `/api/v1`
- Cấu trúc dùng nhiều lần thì khai báo ở `components` rồi dùng `$ref`
- Trường bắt buộc phải có trong `required` và được khai báo trong `properties`
- File đang dùng OpenAPI `3.0.3`: trường có thể rỗng ghi `nullable: true`
- Thụt lề bằng dấu cách, không dùng Tab
- Trước khi mở PR, kiểm tra extension không còn báo lỗi
