<!-- Nguồn: nhánh dev-nguyen (chufeebanhton/medicare), commit 2026-12-08 "sap xep lai cau truc backend", đường dẫn gốc server/src/docs/data-model.md. Bản sao nguyên văn, chưa chỉnh sửa. Chờ nhóm xác nhận; xem open-conflicts.md. -->

# MediCare Data Model

> **Trạng thái:** DRAFT | **Cập nhật:** 2026-12-09 | **Chủ sở hữu:** Nguyên

* **Dự án:** MediCare – Doctor Appointment Booking System
* **Ngôn ngữ:** TypeScript
* **Nguồn dữ liệu:** Mock Data / In-memory
* **Kiến trúc:** UI → HTTP Request → HTTP Server (`node:http`) → API Layer → Service Layer → Data Layer / Mock Repository
* **Phạm vi:** MVP
* **Trạng thái:** Draft – Chờ nhóm xác nhận

## 1. Mục tiêu và phạm vi

Data Model định nghĩa các thực thể dữ liệu, mối quan hệ và ràng buộc phục vụ hệ thống đặt lịch khám MediCare.

Mô hình được xây dựng dựa trên API Design, Architecture và Common Contract đã thống nhất.

### Trong MVP:
* Dữ liệu được lưu dưới dạng Mock Data / in-memory.
* Chưa triển khai database thực tế.
* Không tạo thực thể `PatientProfile`.
* Một tài khoản `Patient` có thể đặt lịch cho bản thân hoặc người khác.
* Thông tin người thực tế đi khám được lưu trực tiếp trong `Appointment`.
* Không lưu hồ sơ người thân để tái sử dụng trong MVP.

## 2. Danh sách thực thể

Data Model MVP gồm các thực thể chính:

| Nhóm | Thực thể | Vai trò |
| :--- | :--- | :--- |
| Authentication | `Patient` | Tài khoản bệnh nhân |
| Authentication | `Session` | Phiên đăng nhập |
| Authentication | `OTPChallenge` | Trạng thái xác minh số điện thoại |
| Doctor | `Doctor` | Thông tin bác sĩ |
| Doctor | `Specialty` | Chuyên khoa |
| Doctor | `Hospital` | Cơ sở y tế |
| Schedule | `Schedule` | Lịch làm việc của bác sĩ |
| Schedule | `TimeSlot` | Khung giờ khám |
| Appointment | `Appointment` | Lịch hẹn khám |
| Notification | `Notification` | Thông báo gửi đến bệnh nhân |

## 3. Chi tiết thực thể

### 3.1 Patient

Đại diện cho tài khoản bệnh nhân đăng ký và sử dụng hệ thống.

#### Các thuộc tính:

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Có | Định danh bệnh nhân |
| `fullName` | `string` | Có | Họ và tên |
| `phone` | `string` | Có | Số điện thoại đăng nhập |
| `email` | `string` | Không | Email |
| `password` | `string` | Có | Thông tin mật khẩu nội bộ |
| `dob` | `string` | Có | Ngày sinh |
| `gender` | `Gender` | Có | Giới tính |
| `createdAt` | `string` | Có | Thời điểm tạo tài khoản |

#### Quy tắc:
* `id` phải duy nhất.
* `phone` không được trùng giữa các tài khoản.
* Email nếu được cung cấp phải duy nhất.
* `dob` không được nằm trong tương lai.
* `password` chỉ tồn tại trong dữ liệu nội bộ, không được trả về Frontend.
* `PatientResponse` sử dụng cấu trúc đã định nghĩa trong Common Contract và không chứa `password`.

### 3.2 Session

Đại diện cho phiên đăng nhập của `Patient`.

#### Vai trò:
* Xác định tài khoản đang đăng nhập.
* Cung cấp ngữ cảnh xác thực cho các API yêu cầu đăng nhập.
* Liên kết phiên đăng nhập với `Patient` tương ứng.

#### Quan hệ:
* Một `Session` thuộc về một `Patient`.
* `Session` được tạo khi đăng nhập thành công.
* `Session` hiện tại bị hủy khi đăng xuất.
* Session được vận chuyển giữa Client và Server bằng Cookie; Server gửi Cookie qua `Set-Cookie`, Client gửi Cookie trong các request cần xác thực.

> `CONFIRMED`: Session thuộc về một Patient, được tạo sau đăng nhập thành công, bị xóa khi logout và được vận chuyển bằng Cookie. `PENDING`: cấu trúc/định dạng Session ID, thời hạn Session, tên Cookie và các thuộc tính Cookie.

### 3.3 OTPChallenge

Đại diện cho trạng thái xác minh số điện thoại trong quá trình đăng ký.

#### Thông tin nghiệp vụ cần quản lý:
* Số điện thoại được yêu cầu xác minh.
* OTP được cấp.
* Thời hạn của OTP.
* Trạng thái xác minh.
* Verification Token sau khi xác minh thành công.
* Trạng thái sử dụng của Verification Token.

#### Quy tắc:
* OTP gồm 6 chữ số.
* OTP hết hạn sau 5 phút.
* OTP chỉ được xác minh một lần.
* OTP mới vô hiệu hóa OTP và trạng thái xác minh cũ của cùng số điện thoại.
* Verification Token phải gắn với số điện thoại đã xác minh.
* Token chỉ được sử dụng một lần.
* Token hết hạn theo thời hạn còn lại của OTP Challenge ban đầu.
* OTP Challenge được hoàn tất hoặc xóa sau đăng ký thành công, hoặc khi hết hạn.
* OTPChallenge được tra cứu theo số điện thoại; không bắt buộc có quan hệ tới `Patient`.

> `PENDING`: Schema trường cụ thể và kiểu lưu trữ của OTPChallenge/Verification Token chưa được thống nhất; các quy tắc trên mô tả hành vi, không tự xác định thêm thuộc tính.

### 3.4 Doctor

Đại diện cho bác sĩ cung cấp dịch vụ khám bệnh.

#### Thông tin nghiệp vụ:
* Định danh bác sĩ.
* Thông tin bác sĩ.
* Trạng thái hoạt động.
* Chuyên khoa.
* Cơ sở y tế công tác.

#### Quy tắc:
* Chỉ bác sĩ có trạng thái `ACTIVE` được trả về mặc định trong danh sách bác sĩ.
* `Doctor` phải liên kết với `Specialty` và `Hospital` phù hợp.
* `Doctor` được sử dụng trong `Schedule` và `Appointment`.

> `PENDING`: Các thuộc tính cụ thể của hồ sơ bác sĩ chưa được tài liệu thống nhất; không suy diễn thêm trường dữ liệu.

### 3.5 Specialty

Đại diện cho chuyên khoa y tế.

#### Vai trò:
* Phân loại bác sĩ theo chuyên khoa.
* Hỗ trợ lọc danh sách bác sĩ.
* Là cơ sở ưu tiên khi tìm bác sĩ thay thế.

> `PENDING`: Các thuộc tính cụ thể của `Specialty` chưa được thống nhất; không suy diễn thêm trường dữ liệu.

### 3.6 Hospital

Đại diện cho cơ sở y tế.

#### Vai trò:
* Quản lý thông tin cơ sở y tế.
* Liên kết với `Doctor`.
* Là thông tin cơ sở khám trong `Appointment`.

> `PENDING`: Các thuộc tính cụ thể của `Hospital` chưa được thống nhất; không suy diễn thêm trường dữ liệu.

### 3.7 Schedule

Đại diện cho lịch làm việc của một bác sĩ.

#### Thông tin nghiệp vụ cần quản lý:
* Định danh Schedule.
* Bác sĩ sở hữu lịch.
* Ngày làm việc.
* Trạng thái ngày làm việc hoặc ngày nghỉ.

#### Quy tắc:
* Một `Doctor` không thể có hai `Schedule` trong cùng một ngày.
* `Schedule` không được nằm trong quá khứ.
* `Schedule` ngày nghỉ không được chứa `TimeSlot` đặt khám.
* `Schedule` phải thuộc về một `Doctor` hợp lệ.

> `PENDING`: Các thuộc tính khác ngoài thông tin Schedule đã liệt kê và các quy tắc trên chưa được thống nhất; không suy diễn thêm trường dữ liệu.

### 3.8 TimeSlot

Đại diện cho một khung giờ khám thuộc `Schedule`.

#### Các thuộc tính đã được xác định:

| Thuộc tính | Kiểu dữ liệu | Mô tả |
| :--- | :--- | :--- |
| `slotId` | `string` | Định danh khung giờ |
| `startTime` | `string` | Thời điểm bắt đầu |
| `endTime` | `string` | Thời điểm kết thúc |
| `capacity` | `number` | Sức chứa tối đa |

#### Quy tắc:
* `TimeSlot` phải thuộc về một `Schedule` hợp lệ.
* `capacity` phải lớn hơn 0.
* `startTime` phải trước `endTime`.
* Các `TimeSlot` trong cùng `Schedule` không được chồng lấn thời gian.
* Không lưu `bookedCount` trong `TimeSlot`.
* `bookedCount` và số chỗ còn lại được tính từ `Appointment`: chỉ `PENDING` và `CONFIRMED` chiếm capacity; `CANCELLED`, `REJECTED` và `COMPLETED` không chiếm capacity.
* Capacity phải được kiểm tra khi tạo Appointment.

### 3.9 Appointment

Đại diện cho một lịch hẹn khám. Đây là thực thể trung tâm của hệ thống, liên kết tài khoản đặt lịch với bác sĩ, lịch làm việc và khung giờ khám.

#### Các thuộc tính:

| Thuộc tính | Kiểu dữ liệu | Bắt buộc | Mô tả |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Có | Định danh lịch hẹn |
| `patientId` | `string` | Có | ID tài khoản `Patient` đặt lịch |
| `patientName` | `string` | Có | Họ tên người thực tế đi khám |
| `patientDob` | `string` | Có | Ngày sinh người đi khám |
| `patientGender` | `Gender` | Có | Giới tính người đi khám |
| `patientPhone` | `string` | Không | Số điện thoại người đi khám |
| `doctorId` | `string` | Có | ID bác sĩ |
| `hospitalId` | `string` | Có | ID cơ sở y tế |
| `scheduleId` | `string` | Có | ID lịch làm việc |
| `slotId` | `string` | Có | ID khung giờ khám |
| `reason` | `string` | Có | Lý do khám |
| `status` | `AppointmentStatus` | Có | Trạng thái lịch hẹn |
| `createdAt` | `string` | Có | Thời điểm tạo lịch hẹn |

#### Quy tắc về người đặt lịch và người đi khám:
* `patientId` luôn tham chiếu đến tài khoản `Patient` đang đăng nhập.
* Người đặt lịch có thể là người đi khám hoặc đặt lịch thay cho người khác.
* `patientName`, `patientDob`, `patientGender` lưu thông tin người thực tế đi khám.
* `patientPhone` là thông tin tùy chọn.
* Không tạo `PatientProfile` trong MVP.
* Không tạo quan hệ hồ sơ người thân riêng.
* Thông tin người đi khám được lưu trực tiếp trong từng `Appointment`.

#### Quy tắc trạng thái:
`Appointment` sử dụng `AppointmentStatus`:
* `PENDING`
* `CONFIRMED`
* `CANCELLED`
* `COMPLETED`
* `REJECTED`

Các chuyển trạng thái hợp lệ:
* `PENDING` → `CONFIRMED`
* `PENDING` → `REJECTED`
* `PENDING` → `CANCELLED`
* `CONFIRMED` → `CANCELLED`
* `CONFIRMED` → `COMPLETED`

#### Quy tắc sức chứa:

| Trạng thái | Chiếm sức chứa |
| :--- | :--- |
| `PENDING` | Có |
| `CONFIRMED` | Có |
| `CANCELLED` | Không |
| `REJECTED` | Không |
| `COMPLETED` | Không |

#### Quy tắc dữ liệu:
* `Appointment` phải tham chiếu đến `Patient`, `Doctor`, `Hospital`, `Schedule` và `TimeSlot` hợp lệ.
* `Schedule` phải thuộc về `Doctor` được gán.
* `TimeSlot` phải thuộc về `Schedule`.
* `Hospital` phải khớp với `Doctor` được gán.
* Không được vượt quá sức chứa của `TimeSlot`.
* `createdAt` là bất biến.
* Bệnh nhân được phép đặt các lịch hẹn bị trùng khung giờ theo business rule hiện tại.

### 3.10 Notification

Đại diện cho thông báo liên quan đến lịch hẹn của bệnh nhân.

#### Các thuộc tính:

| Thuộc tính | Kiểu dữ liệu | Mô tả |
| :--- | :--- | :--- |
| `id` | `string` | Định danh thông báo |
| `appointmentId` | `string` | Lịch hẹn liên quan |
| `patientId` | `string` | Bệnh nhân nhận thông báo |
| `type` | *PENDING – Chờ nhóm xác nhận* | Loại thông báo |
| `title` | `string` | Tiêu đề |
| `message` | `string` | Nội dung |
| `channel` | *PENDING – Chờ nhóm xác nhận* | Kênh gửi |
| `status` | `NotificationStatus` | Trạng thái xử lý |
| `createdAt` | `string` | Thời điểm tạo |
| `isRead` | `boolean` | Trạng thái đã đọc |

`status` sử dụng `NotificationStatus` được định nghĩa trong [Common Contract](api-contracts/common.md); tài liệu này không định nghĩa lại tập giá trị.

#### Quy tắc:
* `Notification` được tạo sau khi đặt lịch, hủy lịch hoặc đổi bác sĩ thành công.
* `Notification` phải thuộc về `Patient` tương ứng.
* `Patient` chỉ được truy cập `Notification` của chính mình.
* Đánh dấu đã đọc cập nhật `isRead` thành `true`.
* Thao tác đánh dấu đã đọc phải có tính idempotent.
* Lỗi gửi `Notification` không được làm thất bại thao tác `Appointment`.

## 4. Mối quan hệ giữa các thực thể

| Thực thể A | Quan hệ | Thực thể B | Ý nghĩa |
| :--- | :--- | :--- | :--- |
| `Patient` | `1 - N` | `Session` | Một tài khoản có thể có nhiều phiên đăng nhập |
| `Patient` | `1 - N` | `Appointment` | Một tài khoản có thể tạo nhiều lịch hẹn |
| `Patient` | `1 - N` | `Notification` | Một tài khoản có thể có nhiều thông báo |
| `Doctor` | `1 - N` | `Schedule` | Một bác sĩ có nhiều lịch làm việc |
| `Doctor` | `1 - N` | `Appointment` | Một bác sĩ có nhiều lịch hẹn |
| `Specialty` | `1 - N` | `Doctor` | Một chuyên khoa có nhiều bác sĩ |
| `Hospital` | `1 - N` | `Doctor` | Một cơ sở y tế có nhiều bác sĩ |
| `Hospital` | `1 - N` | `Appointment` | Một cơ sở y tế có nhiều lịch hẹn |
| `Schedule` | `1 - N` | `TimeSlot` | Một lịch làm việc có nhiều khung giờ |
| `Schedule` | `1 - N` | `Appointment` | Một lịch làm việc có thể có nhiều lịch hẹn |
| `TimeSlot` | `1 - N` | `Appointment` | Một khung giờ có thể có nhiều lịch hẹn trong giới hạn sức chứa |
| `Appointment` | `1 - N` | `Notification` | Một lịch hẹn có thể phát sinh nhiều thông báo |

> **Lưu ý:** `OTPChallenge` là dữ liệu phục vụ quy trình xác minh số điện thoại, không phải hồ sơ bệnh nhân. Thông tin người đi khám trong MVP không tạo thành một thực thể độc lập.

## 5. Các ràng buộc toàn hệ thống

### 5.1 Định danh
* ID của các thực thể phải duy nhất.
* Các quan hệ tham chiếu phải trỏ đến thực thể tồn tại và hợp lệ.

### 5.2 Appointment và Schedule
* `Appointment` phải tham chiếu đúng `Doctor`, `Hospital`, `Schedule` và `TimeSlot`.
* `Schedule` phải thuộc về `Doctor` tương ứng.
* `TimeSlot` phải thuộc về `Schedule` tương ứng.
* `Hospital` phải khớp với `Doctor`.
* Không vượt quá `capacity` của `TimeSlot`.

### 5.3 Tính nhất quán
* `createdAt` của `Appointment` không được thay đổi sau khi tạo.
* Thay đổi trạng thái `Appointment` phải tuân theo các chuyển trạng thái hợp lệ.
* Sức chứa được tính dựa trên `Appointment` có trạng thái chiếm chỗ.
* `Notification` thất bại không làm thay đổi kết quả thành công của `Appointment`.

## 6. Phạm vi chưa triển khai trong MVP

Các nội dung sau chưa thuộc Data Model MVP:
* `PatientProfile` hoặc hồ sơ người thân có thể tái sử dụng.
* Medical Record.
* Prescription.
* Kết quả xét nghiệm.
* Payment / Invoice.
* Payment Gateway.

> Các chức năng mở rộng có thể được xem xét ở phiên bản V2 sau khi MVP hoàn thành và được đánh giá.

## 7. Điểm cần đồng bộ với API Design

API Design và Data Model thống nhất `CreateAppointmentRequest` với các trường:
* `doctorId`
* `scheduleId`
* `slotId`
* `reason`
* `patientName`
* `patientDob`
* `patientGender`
* `patientPhone?`

`patientId` vẫn được Backend lấy từ Session hiện tại, không nhận từ Frontend. Không tạo `PatientProfile`.

> **Implementation gap:** Model và service hiện có trong source chưa chứa các trường người đi khám trong Appointment/request. Đây là phần code chưa đồng bộ với baseline tài liệu; phạm vi chỉnh sửa tài liệu này không thay đổi code.

---

> **Kết luận:** Data Model này là bản thiết kế MVP dựa trên API Design và Architecture hiện tại, đồng thời áp dụng quyết định đặt lịch cho người khác mà không cần lưu hồ sơ người thân. Các thuộc tính chưa được xác định rõ trong tài liệu nguồn sẽ tiếp tục được thống nhất trước khi triển khai.