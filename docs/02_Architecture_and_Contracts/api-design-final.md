<!-- Nguồn: nhánh dev-nguyen (chufeebanhton/medicare), commit 2026-12-08 "sap xep lai cau truc backend", đường dẫn gốc server/src/docs/api-design-final.md. Bản sao nguyên văn, chưa chỉnh sửa. Chờ nhóm xác nhận; xem open-conflicts.md. -->

# MediCare — Chốt Thiết Kế API (API Design Finalization)

> **Trạng thái:** DRAFT | **Cập nhật:** 2026-12-09 | **Chủ sở hữu:** Nguyên

- Tài liệu: API Design Final
- Phiên bản: 1.0
- Dự án: MediCare — Đặt lịch khám Bác sĩ - Bệnh nhân
- Công nghệ: TypeScript / Mock Data
- Kiến trúc: UI → HTTP Request → HTTP Server (`node:http`) → API Layer → Service Layer → Data Layer / Mock Repository
- Trạng thái: Baseline thiết kế đã được phê duyệt
## 1. Kiến trúc
MediCare sử dụng kiến trúc 4 tầng:
1. UI / Presentation Layer (Tầng Giao diện / Trình bày)
2. API Layer (Tầng API)
3. Service / Business Logic Layer (Tầng Nghiệp vụ / Logic nghiệp vụ)
4. Data Layer / Mock Repository (Tầng Dữ liệu / Mock Repository)
Các quy tắc kiến trúc:
- UI không truy cập trực tiếp vào Mock Data.
- UI không thực thi trực tiếp Business Logic.
- API giữ các function contract hiện có và định nghĩa HTTP endpoint để nhận request, gọi Service và chuyển kết quả thành HTTP response.
- Service xử lý business logic và validation.
- Repository xử lý việc truy xuất và cập nhật dữ liệu.
- API đóng vai trò cầu nối giữa UI và Service.
- HTTP Server dùng `node:http`, mặc định lắng nghe port `3000`; đây là hạ tầng tiếp nhận và định tuyến request tới API Layer, không phải layer nghiệp vụ thứ năm.
- MVP dùng Mock Data / in-memory, chưa yêu cầu database thực tế.
## 2. Các nhóm API
### 2.1 Auth API
- registerPatient()
- requestOTP()
- verifyOTP()
- loginPatient()
- logoutPatient()
- getCurrentPatient()
### 2.2 Doctor API
- getDoctors()
- getDoctorById()
- searchDoctors()
- filterDoctors()
- getSpecialties()
- getHospitals()
### 2.3 Schedule API
- getDoctorSchedules()
- getScheduleById()
- getAvailableSlots()
- getSlotById()
### 2.4 Appointment API
- createAppointment()
- cancelAppointment()
- getAppointmentById()
- getPatientAppointments()
- getDoctorAppointments()
- rescheduleAppointmentDoctor()
### 2.5 Notification API
- getPatientNotifications()
- getNotificationById()
- markNotificationAsRead()

### 2.6 Trạng thái endpoint

- Các endpoint Auth ở mục 3.1 được giữ là `CONFIRMED` theo baseline API hiện có.
- Endpoint HTTP cho Doctor, Schedule, Appointment và Notification ở mục 3.2–3.5 là `PROPOSED – Chờ nhóm xác nhận`; chúng ánh xạ các function contract hiện có, không thay thế hoặc xóa các contract đó.
- `PROPOSED` là thiết kế tài liệu, không khẳng định endpoint đã được triển khai trong code.
- Với endpoint `PROPOSED`, chi tiết HTTP Request/Response (cách truyền payload và schema cụ thể) vẫn `PENDING – Chờ nhóm xác nhận`, trừ các function contract đã được mô tả riêng.

### 2.7 Kiểu phản hồi API dùng chung (Common API Response)

Mọi endpoint thuộc API Layer sử dụng cấu trúc `ApiResponse<T>` được định nghĩa thống nhất trong [Common Contract](api-contracts/common.md).
- Thành công: { success: true; data: T }
- Thất bại: { success: false; error: ApiError }
`ApiError` gồm `code: ErrorCode` và `message: string`. Không định nghĩa cấu trúc phản hồi riêng cho từng nhóm API. HTTP status nằm ngoài response body nhưng body vẫn phải theo envelope `ApiResponse<T>`.

## 3. Hợp đồng API (API Contracts)

### 3.1 Auth

HTTP Endpoints — `CONFIRMED`

| Method | Endpoint | Request | Success data |
| :--- | :--- | :--- | :--- |
| POST | `/api/v1/auth/otp-challenges` | `RequestOTPRequest` | `OTPChallengeResponse` |
| POST | `/api/v1/auth/otp-verifications` | `VerifyOTPRequest` | `OTPVerificationResponse` |
| POST | `/api/v1/auth/registrations` | `RegisterPatientRequest` | `PatientResponse` |
| POST | `/api/v1/auth/sessions` | `LoginPatientRequest` | `PatientResponse` + Cookie |
| DELETE | `/api/v1/auth/sessions/current` | Current Session Cookie | `null` |
| GET | `/api/v1/auth/me` | Current Session Cookie | `PatientResponse` |


Request Contracts
RequestOTPRequest
- phone: string
VerifyOTPRequest
- phone: string
- otp: string
RegisterPatientRequest
- fullName: string
- phone: string
- email?: string
- password: string
- dob: string
- gender: Gender
- verificationToken: string
LoginPatientRequest
- phone: string
- password: string
Response Contracts
OTPChallengeResponse
- expiresIn: number (seconds)
OTPVerificationResponse
- verificationToken: string
PatientResponse

Sử dụng cấu trúc `PatientResponse` được định nghĩa trong [Common Contract](api-contracts/common.md).
HTTP Response Rules
Endpoint	Success Status
POST /api/v1/auth/otp-challenges	200 OK
POST /api/v1/auth/otp-verifications	200 OK
POST /api/v1/auth/registrations	201 Created
POST /api/v1/auth/sessions	200 OK
DELETE /api/v1/auth/sessions/current	200 OK
GET /api/v1/auth/me	200 OK


Tất cả response body sử dụng cấu trúc `ApiResponse<T>` được định nghĩa trong [Common Contract](api-contracts/common.md).
Authentication Session
- Đăng nhập thành công tạo Session cho bệnh nhân.
- Session được truyền giữa Client và Server thông qua Cookie.
- Server gửi Cookie bằng HTTP response header Set-Cookie.
- Các request yêu cầu xác thực phải gửi Cookie Session.
- Đăng xuất hủy Session hiện tại và xóa Cookie tương ứng.
- `PENDING`: cấu trúc/định dạng Session ID, thời hạn Session, tên Cookie và các thuộc tính Cookie.
Business Rules
OTP Verification
- OTP gồm 6 chữ số.
- OTP hết hạn sau 5 phút.
- OTP chỉ được xác minh một lần.
- OTP và trạng thái xác minh được lưu độc lập theo số điện thoại.
- Yêu cầu OTP mới sẽ vô hiệu hóa OTP và trạng thái xác minh cũ của cùng số điện thoại.
- Trạng thái xác minh giữ hiệu lực đến hết thời hạn của challenge, không gia hạn sau khi xác minh thành công.
- OTP sai không đánh dấu challenge đã xác minh.
- OTP challenge chỉ bị xóa sau đăng ký thành công hoặc khi hết hạn.
Verification Token
- Khi xác minh OTP thành công, Server cấp verificationToken.
- Token phải gắn với số điện thoại đã xác minh.
- Token có thời hạn bằng thời hạn còn lại của OTP challenge ban đầu.
- Xác minh OTP thành công không làm gia hạn thời hạn challenge.
- Token chỉ được sử dụng một lần.
- Đăng ký phải sử dụng đúng số điện thoại đã xác minh.
- Token không hợp lệ, hết hạn hoặc đã sử dụng không được chấp nhận.
- Sau khi đăng ký thành công, token và OTP challenge được đánh dấu hoàn tất hoặc xóa theo quy tắc quản lý challenge.
Patient Registration
- Đăng ký chỉ diễn ra sau khi xác thực OTP thành công.
- fullName, phone, password, dob là các trường bắt buộc.
- dob không được nằm trong tương lai.
- `gender` phải thuộc `Gender` được định nghĩa trong Common Contract.
- Email là tùy chọn; nếu được cung cấp thì phải duy nhất.
- Số điện thoại đã đăng ký thì không thể đăng ký lại.
- PatientResponse không chứa password; password chỉ được giữ trong dữ liệu Patient nội bộ để xác thực.
Session
- Đăng nhập bằng số điện thoại và mật khẩu.
- Đăng nhập thành công tạo một Session.
- Đăng xuất xóa Session hiện tại.
- GET /api/v1/auth/me lấy thông tin bệnh nhân gắn với Session hiện tại.
- Request không có Session hợp lệ không được truy cập tài nguyên yêu cầu xác thực.
OTP Debug
- OTP debug chỉ tồn tại cho test, hoặc development/demo khi OTP_DEBUG_ENABLED=true; production luôn tắt OTP debug.
- requestOTP không trả OTP debug trong response mặc định.
Auth Error Codes and HTTP Status
ErrorCode	HTTP Status	Ý nghĩa
VALIDATION_ERROR	400	Dữ liệu đầu vào không hợp lệ
INVALID_OTP	400	OTP không chính xác
OTP_EXPIRED	400	OTP hết hạn
INVALID_VERIFICATION_TOKEN	400	Token xác minh không hợp lệ
VERIFICATION_TOKEN_EXPIRED	400	Token xác minh hết hạn
PHONE_ALREADY_EXISTS	409	Số điện thoại đã đăng ký
INVALID_CREDENTIALS	401	Sai số điện thoại hoặc mật khẩu
UNAUTHORIZED	401	Chưa đăng nhập hoặc Session không hợp lệ


Mọi lỗi được trả về theo cấu trúc thất bại của ApiResponse<T>:
{
  "success": false,
  "error": {
    "code": "INVALID_OTP",
    "message": "OTP is invalid"
  }
}
### 3.2 Doctor
Function	Input	Output
getDoctors	page?, limit?	Doctor List + Pagination
getDoctorById	doctorId	Doctor
searchDoctors	keyword	Doctor List
filterDoctors	specialtyId?, hospitalId?	Doctor List
getSpecialties	None	Specialty[]
getHospitals	None	Hospital[]

HTTP endpoint mapping — `PROPOSED – Chờ nhóm xác nhận`

| Function contract | Proposed HTTP endpoint | Success status |
| :--- | :--- | :--- |
| `getDoctors`, `searchDoctors`, `filterDoctors` | `GET /api/v1/doctors?page=&limit=&keyword=&specialtyId=&hospitalId=` | `200 OK` |
| `getDoctorById` | `GET /api/v1/doctors/{doctorId}` | `200 OK` |
| `getSpecialties` | `GET /api/v1/specialties` | `200 OK` |
| `getHospitals` | `GET /api/v1/hospitals` | `200 OK` |

Việc kết hợp query parameter và chi tiết response ngoài function contract hiện có vẫn `PENDING – Chờ nhóm xác nhận`.

Các quy tắc:
- Mặc định chỉ trả về các bác sĩ đang ACTIVE.
- Tìm kiếm không phân biệt chữ hoa/thường.
- Tìm kiếm áp dụng trên tên bác sĩ.
- Bộ lọc hỗ trợ Chuyên khoa (Specialty) và Cơ sở y tế (Hospital).
- getDoctors hỗ trợ phân trang (pagination).
### 3.3 Schedule
Function	Input	Output
getDoctorSchedules	doctorId, startDate?, endDate?	Schedule[]
getScheduleById	scheduleId	Schedule
getAvailableSlots	scheduleId	AvailableSlot[]
getSlotById	slotId	TimeSlot

HTTP endpoint mapping — `PROPOSED – Chờ nhóm xác nhận`

| Function contract | Proposed HTTP endpoint | Success status |
| :--- | :--- | :--- |
| `getDoctorSchedules` | `GET /api/v1/doctors/{doctorId}/schedules?startDate=&endDate=` | `200 OK` |
| `getScheduleById` | `GET /api/v1/schedules/{scheduleId}` | `200 OK` |
| `getAvailableSlots` | `GET /api/v1/schedules/{scheduleId}/available-slots` | `200 OK` |
| `getSlotById` | `GET /api/v1/slots/{slotId}` | `200 OK` |


AvailableSlot:
interface AvailableSlot {
    slotId: string;
    startTime: string;
    endTime: string;
    capacity: number;
    bookedCount: number;
    remainingCapacity: number;
}

Các quy tắc:
- Mặc định loại trừ các lịch làm việc và khung giờ (slot) trong quá khứ.
- Lịch nghỉ (day-off) không thể chứa slot đặt khám.
- Sức chứa/chỗ trống được tính toán từ dữ liệu Appointment.
- bookedCount không lưu trữ trong TimeSlot.
- TimeSlot phải thuộc về một Schedule hợp lệ.
### 3.4 Appointment
createAppointment
- Request:
interface CreateAppointmentRequest {
    doctorId: string;
    scheduleId: string;
    slotId: string;
    reason: string;
    patientName: string;
    patientDob: string;
    patientGender: Gender;
    patientPhone?: string;
}

- Response: ApiResponse<Appointment>
- Các quy tắc:
- `patientId` không có trong request; Backend lấy ID tài khoản Patient từ Session hiện tại.
- `patientName`, `patientDob`, `patientGender` và `patientPhone?` mô tả người thực tế đi khám, có thể khác tài khoản đang đăng nhập.
- Bệnh nhân phải đã xác thực (đăng nhập).
- Bác sĩ phải tồn tại và đang ở trạng thái ACTIVE.
- Lịch làm việc phải tồn tại và không phải ngày nghỉ.
- Slot phải thuộc về Schedule đó.
- Slot phải còn sức chứa khả dụng.
- Lịch hẹn không được nằm trong quá khứ.
- Giới hạn đặt lịch trước trong vòng 7 ngày.
- Lý do khám (reason) phải hợp lệ.
- Sức chứa phải được kiểm tra lại trước khi đặt lịch.
- Lịch hẹn được tạo ở trạng thái PENDING và chuyển ngay sang CONFIRMED.
- Thông báo (Notification) được tạo sau khi đặt lịch thành công.
cancelAppointment
- Request:
interface CancelAppointmentRequest {
    appointmentId: string;
}

- Response: ApiResponse<Appointment>
- Các quy tắc:
- Bệnh nhân chỉ có thể hủy lịch hẹn của chính mình.
- Chỉ các lịch hẹn ở trạng thái PENDING hoặc CONFIRMED mới được hủy.
- Việc hủy phải diễn ra trước thời điểm khám ít nhất 24 giờ.
- Hủy lịch sẽ giải phóng sức chứa (capacity).
- Thông báo được tạo sau khi hủy lịch thành công.
getAppointmentById
- Input: appointmentId
- Output: ApiResponse<Appointment>
- Bệnh nhân phải là chủ sở hữu của lịch hẹn đó.
getPatientAppointments
- Input: status?, page?, limit?
- Bệnh nhân được lấy từ Session.
- Output: Appointment List + Pagination.
getDoctorAppointments
- Input: doctorId, date?, status?
- Output: Appointment List.
rescheduleAppointmentDoctor
- Request:
interface RescheduleAppointmentDoctorRequest {
    appointmentId: string;
}

- Response: ApiResponse<Appointment>
- Các quy tắc:
- Tìm một bác sĩ thay thế đang ở trạng thái ACTIVE.
- Ưu tiên cùng Chuyên khoa (Specialty).
- Bác sĩ thay thế phải có Schedule và Slot tương thích.
- Slot thay thế phải còn sức chứa khả dụng.
- Kiểm tra hợp lệ Slot thay thế trước khi cập nhật Appointment.
- Nếu không tìm thấy bác sĩ thay thế, trả về mã lỗi ALTERNATIVE_DOCTOR_NOT_FOUND.
- Nếu thành công, cập nhật Doctor, Hospital, Schedule và Slot.
- Tạo Notification sau khi đổi bác sĩ thành công.

HTTP endpoint mapping — `PROPOSED – Chờ nhóm xác nhận`

| Function contract | Proposed HTTP endpoint | Success status |
| :--- | :--- | :--- |
| `createAppointment` | `POST /api/v1/appointments` | `201 Created` |
| `cancelAppointment` | `POST /api/v1/appointments/{appointmentId}/cancellations` | `200 OK` |
| `getAppointmentById` | `GET /api/v1/appointments/{appointmentId}` | `200 OK` |
| `getPatientAppointments` | `GET /api/v1/patients/me/appointments?status=&page=&limit=` | `200 OK` |
| `getDoctorAppointments` | `GET /api/v1/doctors/{doctorId}/appointments?date=&status=` | `200 OK` |
| `rescheduleAppointmentDoctor` | `POST /api/v1/appointments/{appointmentId}/doctor-rescheduling` | `200 OK` |

Quyền truy cập `getDoctorAppointments` là `PENDING – Chờ nhóm xác nhận`; route đề xuất không quyết định vai trò nào được phép gọi.

### 3.5 Notification
Function	Input	Output
getPatientNotifications	page?, limit?, isRead?	Notification List + Pagination
getNotificationById	notificationId	Notification
markNotificationAsRead	notificationId	Notification

HTTP endpoint mapping — `PROPOSED – Chờ nhóm xác nhận`

| Function contract | Proposed HTTP endpoint | Success status |
| :--- | :--- | :--- |
| `getPatientNotifications` | `GET /api/v1/notifications?page=&limit=&isRead=` | `200 OK` |
| `getNotificationById` | `GET /api/v1/notifications/{notificationId}` | `200 OK` |
| `markNotificationAsRead` | `PATCH /api/v1/notifications/{notificationId}/read` | `200 OK` |

The notification `type` and `channel` value sets remain `PENDING – Chờ nhóm xác nhận`; see [Common Contract](api-contracts/common.md).

Các quy tắc:
- Chỉ truy cập được các Notification của bệnh nhân hiện tại.
- Quyền sở hữu Notification phải được xác minh.
- markNotificationAsRead cập nhật isRead thành true.
- Cho phép đánh dấu đã đọc trên một Notification vốn đã được đọc trước đó.
- Notification được tạo sau khi Đặt lịch, Hủy lịch hoặc Đổi bác sĩ thành công.
## 4. Quy tắc nghiệp vụ (Business Rules)
### 4.1 Trạng thái lịch hẹn (Appointment Status)
`Appointment.status` sử dụng `AppointmentStatus` được định nghĩa trong [Common Contract](api-contracts/common.md); tài liệu này không định nghĩa lại tập giá trị.

Các chuyển trạng thái được phép:
- PENDING → CONFIRMED
- PENDING → REJECTED
- PENDING → CANCELLED
- CONFIRMED → CANCELLED
- CONFIRMED → COMPLETED
CANCELLED, REJECTED và COMPLETED là các trạng thái kết thúc (terminal states).
### 4.2 Sức chứa / Chỗ trống (Capacity)
Trạng thái	Có chiếm chỗ (Occupies Capacity)?
PENDING	Có
CONFIRMED	Có
CANCELLED	Không
REJECTED	Không
COMPLETED	Không


Sức chứa/chỗ trống được tính từ các bản ghi Appointment.
### 4.3 Đặt lịch (Booking)
- Yêu cầu đã xác thực (đăng nhập).
- Bác sĩ phải đang ACTIVE.
- Schedule phải hợp lệ.
- Schedule không được là ngày nghỉ.
- Slot phải thuộc về Schedule.
- Phải còn sức chứa khả dụng.
- Lịch hẹn không thể ở quá khứ.
- Thời hạn đặt lịch trước là 7 ngày.
- Lý do khám bắt buộc có và được kiểm tra hợp lệ.
- Sức chứa được kiểm tra lại trước khi đặt lịch.
- Đặt lịch thành công chuyển sang trạng thái CONFIRMED.
- Notification được tạo sau khi đặt lịch thành công.
- Bệnh nhân được phép đặt các lịch hẹn bị trùng khung giờ.
### 4.4 Hủy lịch (Cancellation)
- Yêu cầu đúng chủ sở hữu là bệnh nhân.
- Chỉ cho phép hủy khi ở trạng thái PENDING hoặc CONFIRMED.
- Phải hủy trước giờ khám ít nhất 24 giờ.
- Hủy lịch giải phóng sức chứa.
- Notification được tạo sau khi hủy lịch thành công.
### 4.5 Lịch làm việc và Khung giờ (Schedule and TimeSlot)
- Một bác sĩ không thể có hai lịch làm việc trong cùng một ngày.
- Không thể tạo Schedule ở quá khứ.
- Các Slot trong cùng một Schedule không được chồng lấn thời gian.
- Sức chứa (capacity) phải lớn hơn 0.
- Giờ bắt đầu phải trước giờ kết thúc.
- Slot phải thuộc về các Schedule hợp lệ.
- Schedule là ngày nghỉ không thể chứa slot đặt khám.
### 4.6 Đổi bác sĩ (Doctor Replacement)
- Bác sĩ thay thế phải đang ACTIVE.
- Ưu tiên cùng Specialty.
- Schedule và Slot phải khớp với thời điểm của lịch hẹn gốc.
- Slot phải còn sức chứa.
- Kiểm tra hợp lệ trước khi cập nhật.
- Nếu đổi bác sĩ thất bại thì không sửa đổi Appointment gốc.
- Đổi bác sĩ thành công sẽ tạo Notification.
### 4.7 Tính nhất quán dữ liệu (Data Consistency)
- Các ID phải duy nhất.
- Appointment phải tham chiếu tới Patient, Doctor, Hospital, Schedule và Slot hợp lệ.
- Schedule phải thuộc về Doctor được gán.
- Slot phải thuộc về Schedule.
- Hospital phải khớp với Doctor được gán.
- Không được vượt quá sức chứa.
- createdAt là bất biến (immutable).
- Lỗi khi tạo/gửi Notification không làm vô hiệu hóa Appointment.
- Các thao tác thất bại không được trả về trạng thái thành công (success: true).
## 5. Phụ thuộc giữa các API (API Dependency)
- Auth cung cấp ngữ cảnh Session và Patient.
- Doctor cung cấp thông tin Doctor.
- Schedule cung cấp thông tin Schedule và TimeSlot.
- Appointment phụ thuộc vào Auth, Doctor và Schedule.
- Notification được tạo ra từ các sự kiện Appointment thành công.
## 6. Các luồng API (API Flows)
1. Đăng ký: Yêu cầu OTP → Xác thực OTP → Đăng ký.
2. Đăng nhập: Kiểm tra thông tin đăng nhập → Tạo Session.
3. Khám phá Bác sĩ: Danh sách → Tìm kiếm / Lọc → Chi tiết.
4. Khám phá Lịch khám: Bác sĩ → Schedule → Slot.
5. Đặt lịch: Session → Doctor → Schedule → Slot → Lý do → Kiểm tra → Xác nhận → Thông báo.
6. Hủy lịch: Kiểm tra quyền sở hữu → Kiểm tra trạng thái → Kiểm tra thời gian → Hủy → Thông báo.
7. Đổi bác sĩ: Tìm bác sĩ → Kiểm tra Schedule → Kiểm tra Sức chứa → Cập nhật → Thông báo.
8. Thông báo: Tạo → Xử lý → Truy xuất → Đánh dấu đã đọc.
## 7. Mốc triển khai chuẩn (Implementation Baseline)
Thứ tự triển khai:
1. Foundation (Nền tảng)
2. Auth
3. Doctor
4. Schedule
5. Appointment
6. Notification
7. Integration and Testing (Tích hợp và Kiểm thử)
Tài liệu này là baseline thiết kế API chính thức cho giai đoạn triển khai. Mọi thay đổi về API Contracts, Models, Business Rules hoặc API Flow cần được xem xét trước khi triển khai để tránh lệch pha giữa các tầng UI, API và Service.

## 8. Khoảng cách giữa baseline tài liệu và code hiện tại

Các điểm dưới đây là khoảng cách triển khai cần xử lý riêng; tài liệu này không thay đổi code:

- `src/server.ts` hiện chỉ trả response xác nhận cho `GET /`; chưa định tuyến các endpoint Auth hoặc các endpoint `PROPOSED` tới API Layer.
- `Appointment` trong source và `CreateAppointmentRequest` hiện chưa có `patientName`, `patientDob`, `patientGender`, `patientPhone`.
- Auth service hiện trả `{ verified: true }` khi xác minh OTP, chưa phát `verificationToken`; request đăng ký của service cũng chưa nhận token như contract.
- `ErrorCode` trong source hiện chưa khai báo các mã Auth riêng được liệt kê trong Common Contract; Auth service hiện dùng một số mã tổng quát thay thế.
- Luồng tạo Appointment trong source lưu trực tiếp trạng thái `CONFIRMED`, chưa biểu diễn bước tạo `PENDING` rồi chuyển sang `CONFIRMED`.
- Source hiện định nghĩa các giá trị cụ thể cho Notification `type` và `channel`; bộ giá trị công khai vẫn `PENDING` trong tài liệu cho đến khi nhóm xác nhận.
- Doctor replacement trong source cần được kiểm tra để bảo đảm chỉ chọn bác sĩ `ACTIVE`, như business rule đã thống nhất.

Baseline API Design: HOÀN TẤT. Các mục `PROPOSED` và `PENDING` ở trên chưa được xem là quyết định đã chốt.