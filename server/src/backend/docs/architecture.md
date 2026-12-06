# MediCare Architecture

Dự án MediCare là ứng dụng mô phỏng hệ thống đặt lịch khám giữa bệnh nhân và bác sĩ bằng TypeScript, sử dụng HTTP Server được xây dựng bằng `node:http` để tiếp nhận và xử lý các HTTP request. Dữ liệu hiện tại vẫn là dữ liệu mô phỏng (mock data / in-memory), chưa sử dụng database thực tế.

## Kiến trúc 4 tầng

1. **UI / Presentation Layer**: Hiển thị giao diện và nhận thao tác từ người dùng; gửi HTTP request tới API thông qua các endpoint, không truy cập trực tiếp logic nghiệp vụ hoặc dữ liệu thô.
2. **API Layer**: Định nghĩa các endpoint, phương thức HTTP, request/response contract và cấu trúc phản hồi dùng chung (`ApiResponse<T>`, `ApiError`, `ErrorCode`). API Layer tiếp nhận yêu cầu đã được HTTP Server định tuyến và kết nối với Service / Business Logic Layer.
3. **Service / Business Logic Layer**: Xử lý quy tắc nghiệp vụ, kiểm tra dữ liệu và điều phối các thao tác.
4. **Data Layer / Mock Repository**: Cung cấp và thao tác dữ liệu giả lập (mock data / in-memory).

## HTTP Server

HTTP Server được xây dựng bằng module `node:http`, đóng vai trò là điểm tiếp nhận request từ client và gửi response trở lại client.

- Lắng nghe request thông qua cổng được cấu hình (hiện tại là port `3000`).
- Đọc thông tin request như HTTP method, URL, headers và body khi cần.
- Định tuyến request tới endpoint tương ứng trong API Layer.
- Trả HTTP response về client theo kết quả xử lý.
- Không trực tiếp xử lý business logic hoặc truy cập dữ liệu nghiệp vụ.

HTTP Server là thành phần hạ tầng/điểm vào của ứng dụng, không được xem là tầng thứ năm. Kiến trúc logic của MediCare vẫn giữ nguyên 4 tầng như trên.
