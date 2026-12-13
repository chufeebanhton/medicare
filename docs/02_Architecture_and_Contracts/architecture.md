<!-- Nguồn: nhánh dev-nguyen (chufeebanhton/medicare), commit 2026-12-08 "sap xep lai cau truc backend", đường dẫn gốc server/src/docs/architecture.md. Bản sao nguyên văn, chưa chỉnh sửa. Chờ nhóm xác nhận; xem open-conflicts.md. -->

# MediCare Architecture

> **Trạng thái:** DRAFT | **Cập nhật:** 2026-12-09 | **Chủ sở hữu:** Nguyên

Dự án MediCare là ứng dụng đặt lịch khám sử dụng TypeScript và Node.js. HTTP Server được xây dựng bằng module tích hợp sẵn `node:http`; dữ liệu trong MVP là Mock Data / in-memory, chưa sử dụng database thực tế. HTTP Server mặc định lắng nghe tại port `3000`.

## Kiến trúc 4 tầng

Luồng request mục tiêu:

`UI → HTTP Request → HTTP Server (`node:http`) → API Layer → Service Layer → Data Layer / Mock Repository`

1. **UI / Presentation Layer**: Hiển thị giao diện và tiếp nhận thao tác người dùng; gửi HTTP request tới API. Không chứa nghiệp vụ chính và không truy cập trực tiếp Repository.
2. **API Layer**: Định nghĩa HTTP endpoint và request/response contract; kiểm tra request ở mức API; gọi Service Layer; ánh xạ kết quả nghiệp vụ thành HTTP response theo `ApiResponse<T>` và `ApiError`.
3. **Service / Business Logic Layer**: Xử lý quy tắc nghiệp vụ, kiểm tra điều kiện và điều phối thao tác dữ liệu; không phụ thuộc trực tiếp vào UI.
4. **Data Layer / Mock Repository**: Quản lý và truy xuất Mock Data / in-memory. MVP chưa triển khai database thực tế.

## HTTP Server

HTTP Server là thành phần hạ tầng và điểm vào của ứng dụng, không phải layer nghiệp vụ thứ năm.

- Dùng `node:http` để nhận HTTP request và gửi HTTP response.
- Lắng nghe tại port `3000` trong môi trường hiện tại.
- Đọc method, URL, headers và body khi cần.
- Định tuyến request tới endpoint tương ứng trong API Layer; không tự xử lý business logic hoặc truy cập Mock Data.

## Trạng thái triển khai và thiết kế

Entry point `src/server.ts` hiện khởi chạy HTTP Server và trả response xác nhận tại `GET /`. Các endpoint Auth đã được mô tả trong API Design; endpoint cho Doctor, Schedule, Appointment và Notification trong API Design được đánh dấu `PROPOSED` cho đến khi nhóm xác nhận. Việc mô tả endpoint trong tài liệu không khẳng định endpoint đó đã được triển khai hoặc kết nối trong code.
