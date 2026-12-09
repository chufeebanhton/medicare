# ERD đề xuất cho Medicare

> Đây là mô hình dữ liệu đề xuất từ hai frame Figma **User Research** và
> **User Flow**. Repo hiện chưa có mã nguồn server hoặc schema cơ sở dữ liệu,
> vì vậy tài liệu này chưa mô tả một schema đang chạy và chưa phải migration SQL.
> MySQL/MariaDB được dùng làm giả định tương thích với tài liệu setup của dự án;
> cần xác nhận phiên bản cụ thể trước khi viết migration.

## 1. Nguồn và phạm vi

- [User Research — node 119-599](https://www.figma.com/design/33G9kDA7uXvADXQq1oKE7w/VTC?node-id=119-599)
- [User Flow — node 116-7](https://www.figma.com/design/33G9kDA7uXvADXQq1oKE7w/VTC?node-id=116-7)

Research mô tả hành trình tìm bác sĩ, chọn ngày/giờ/cơ sở/hình thức/lý do khám,
xác nhận và theo dõi lịch. User Flow thể hiện đăng ký/đăng nhập, chọn bác sĩ,
đặt lịch, xác nhận, kiểm tra khung giờ còn trống, nhánh lỗi và các mục trong
Hồ sơ của tôi.

Research ghi rõ persona và journey là giả thuyết để định hướng wireframe, chưa
được kiểm chứng bằng phỏng vấn người dùng thật. Vì vậy, ERD phân biệt:

- **MVP đề xuất:** tài khoản, hồ sơ người khám, danh mục bác sĩ/cơ sở, khung giờ,
  lịch hẹn, lịch sử thay đổi và thông báo.
- **Mở rộng cần xác nhận:** dữ liệu khám, kết quả xét nghiệm/điều trị và đơn
  thuốc. Flow có các mục xem những dữ liệu này, nhưng chưa mô tả nội dung,
  quyền ghi, quy trình chuyên môn hoặc yêu cầu lưu trữ.

Ánh xạ nhu cầu thiết kế sang dữ liệu:

- Đăng ký/đăng nhập bằng số điện thoại hoặc email → `user_accounts`.
- Đặt khám cho bản thân/người thân → `patient_profiles` và
  `appointments.booked_by_account_id`.
- Tìm bác sĩ/chuyên khoa, xem cơ sở, giờ trống và phí → `doctors`,
  `specialties`, `doctor_specialties`, `facilities`, `doctor_slots`.
- Xem lại, đổi/hủy lịch và xử lý giờ bị trùng → `appointments`,
  `appointment_events`, cập nhật slot nguyên tử.
- Xem nhắc lịch → `notifications`.
- Xem lịch sử, kết quả xét nghiệm/điều trị, kê thuốc → phần mở rộng ở mục 5;
  chưa nên lưu dữ liệu y tế chi tiết khi chưa có đặc tả.

## 2. ERD MVP

```mermaid
erDiagram
    USER_ACCOUNT ||--|{ PATIENT_PROFILE : manages
    DOCTOR ||--o{ DOCTOR_SPECIALTY : has
    SPECIALTY ||--o{ DOCTOR_SPECIALTY : classifies
    DOCTOR ||--o{ DOCTOR_SLOT : offers
    FACILITY ||--o{ DOCTOR_SLOT : hosts
    USER_ACCOUNT ||--o{ APPOINTMENT : books
    PATIENT_PROFILE ||--o{ APPOINTMENT : receives
    DOCTOR_SLOT ||--o{ APPOINTMENT : used_over_time
    APPOINTMENT ||--o{ APPOINTMENT_EVENT : records
    USER_ACCOUNT o|--o{ APPOINTMENT_EVENT : acts
    DOCTOR_SLOT o|--o{ APPOINTMENT_EVENT : old_slot
    DOCTOR_SLOT o|--o{ APPOINTMENT_EVENT : new_slot
    USER_ACCOUNT ||--o{ NOTIFICATION : receives
    APPOINTMENT o|--o{ NOTIFICATION : relates_to
```

`DOCTOR_SLOT` có thể liên kết với nhiều bản ghi lịch hẹn theo thời gian do lịch
cũ được giữ lại sau khi hủy/đổi. Tuy nhiên, tại một thời điểm chỉ được có tối đa
một lịch hẹn đang chiếm một slot. Ràng buộc này phải được đảm bảo trong giao dịch
đặt lịch, không suy ra chỉ từ cardinality trên sơ đồ.

## 3. Mô tả bảng và trường

Kiểu dữ liệu dưới đây là gợi ý cho MySQL/MariaDB. Các cột `created_at` và
`updated_at` nên lưu UTC; ứng dụng hiển thị theo múi giờ phù hợp.

### 3.1 `user_accounts` — tài khoản đăng nhập

Tách danh tính đăng nhập khỏi thông tin người đi khám để một tài khoản có thể
quản lý hồ sơ người thân.

| Trường | Kiểu gợi ý | Ràng buộc / ý nghĩa |
|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK |
| `phone` | `VARCHAR(20)` | Bắt buộc, UNIQUE; chuẩn hóa về một định dạng trước khi lưu |
| `email` | `VARCHAR(254)` | NULL, UNIQUE khi có; cho phép đăng nhập bằng email hoặc số điện thoại |
| `password_hash` | `VARCHAR(255)` | Bắt buộc; chỉ lưu hash mật khẩu do thư viện phù hợp tạo |
| `status` | `VARCHAR(20)` | `active`, `locked`, `disabled` |
| `terms_accepted_at` | `DATETIME` | Thời điểm chấp thuận điều khoản; NULL nếu chưa chấp thuận |
| `terms_version` | `VARCHAR(40)` | Phiên bản điều khoản được chấp thuận |
| `created_at` | `DATETIME` | Thời điểm tạo |
| `updated_at` | `DATETIME` | Thời điểm cập nhật |

Thông tin xác nhận mật khẩu không được lưu. Màn hình đăng ký cần tạo tài khoản
và hồ sơ người khám mặc định trong cùng một luồng nghiệp vụ.

### 3.2 `patient_profiles` — hồ sơ người khám

Một tài khoản có ít nhất hồ sơ của chính mình; có thể quản lý thêm hồ sơ người
thân. Điều này hỗ trợ persona đặt khám Nhi/thay người thân, nhưng quyền chia sẻ
hồ sơ giữa nhiều tài khoản chưa được mô tả trong thiết kế.

| Trường | Kiểu gợi ý | Ràng buộc / ý nghĩa |
|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK |
| `account_id` | `BIGINT UNSIGNED` | FK → `user_accounts.id`; chủ sở hữu/quản lý hồ sơ |
| `full_name` | `VARCHAR(160)` | Tên người đi khám |
| `date_of_birth` | `DATE` | Ngày sinh; có thể NULL nếu chưa thu thập |
| `gender` | `VARCHAR(30)` | Giá trị do sản phẩm quy định; có thể NULL |
| `relationship_type` | `VARCHAR(20)` | `self`, `child`, `parent`, `spouse`, `other` |
| `phone` | `VARCHAR(20)` | NULL; liên hệ của người đi khám nếu cần |
| `is_default` | `BOOLEAN` | Đánh dấu hồ sơ mặc định của tài khoản |
| `created_at` | `DATETIME` | Thời điểm tạo |
| `updated_at` | `DATETIME` | Thời điểm cập nhật |

Ràng buộc đề xuất: FK `(account_id, id)` được tham chiếu bởi lịch hẹn cùng với
`booked_by_account_id`; khai báo thêm `UNIQUE (account_id, id)` để cặp cột có
thể được tham chiếu làm FK. Như vậy, tài khoản chỉ đặt lịch cho hồ sơ mình quản
lý. Nếu sản phẩm cần đặt hộ giữa các tài khoản, cần thiết kế thêm cơ chế ủy
quyền, không nới lỏng ràng buộc này một cách ngầm định.

### 3.3 `doctors` — bác sĩ

Danh mục bác sĩ cần đủ thông tin để tìm theo tên/chuyên khoa, xem hồ sơ, lịch
trống và phí khám. Những thông tin chưa có trong wireframe không nên tự coi là
trường bắt buộc.

| Trường | Kiểu gợi ý | Ràng buộc / ý nghĩa |
|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK |
| `display_name` | `VARCHAR(160)` | Tên hiển thị/tìm kiếm |
| `profile_summary` | `TEXT` | NULL; mô tả ngắn nếu sản phẩm có hồ sơ bác sĩ |
| `status` | `VARCHAR(20)` | `active`, `inactive` |
| `created_at`, `updated_at` | `DATETIME` | Thời điểm tạo/cập nhật |

Mã hành nghề, học vị, ảnh và các thuộc tính chuyên môn khác cần xác nhận nguồn
dữ liệu và yêu cầu hiển thị trước khi thêm.

### 3.4 `specialties` — chuyên khoa

| Trường | Kiểu gợi ý | Ràng buộc / ý nghĩa |
|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK |
| `name` | `VARCHAR(120)` | Tên chuyên khoa, UNIQUE |
| `status` | `VARCHAR(20)` | `active`, `inactive` |

### 3.5 `doctor_specialties` — liên kết bác sĩ/chuyên khoa

Cho phép một bác sĩ có nhiều chuyên khoa và một chuyên khoa có nhiều bác sĩ.

| Trường | Kiểu gợi ý | Ràng buộc / ý nghĩa |
|---|---|---|
| `doctor_id` | `BIGINT UNSIGNED` | PK, FK → `doctors.id` |
| `specialty_id` | `BIGINT UNSIGNED` | PK, FK → `specialties.id` |

Khóa chính ghép (`doctor_id`, `specialty_id`) ngăn tạo liên kết trùng.

### 3.6 `facilities` — cơ sở khám

Lưu cơ sở để người bệnh xem/chọn địa điểm khám. Nếu sản phẩm triển khai khám từ
xa, slot vẫn gắn một cơ sở quản lý hoặc mô hình cơ sở cần được điều chỉnh theo
nghiệp vụ thật.

| Trường | Kiểu gợi ý | Ràng buộc / ý nghĩa |
|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK |
| `name` | `VARCHAR(160)` | Tên cơ sở |
| `address` | `VARCHAR(500)` | Địa chỉ hiển thị |
| `phone` | `VARCHAR(20)` | NULL; số liên hệ cơ sở |
| `status` | `VARCHAR(20)` | `active`, `inactive` |

### 3.7 `doctor_slots` — khung giờ có thể đặt

Mỗi slot xác định bác sĩ, cơ sở, thời gian, hình thức khám và phí tại thời điểm
được mở bán. Dữ liệu này phục vụ xem lịch trống, lọc ngày/giờ, cơ sở, hình thức
khám và so sánh phí.

| Trường | Kiểu gợi ý | Ràng buộc / ý nghĩa |
|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK |
| `doctor_id` | `BIGINT UNSIGNED` | FK → `doctors.id` |
| `facility_id` | `BIGINT UNSIGNED` | FK → `facilities.id` |
| `starts_at` | `DATETIME` | Bắt đầu slot |
| `ends_at` | `DATETIME` | Kết thúc; phải lớn hơn `starts_at` |
| `visit_mode` | `VARCHAR(20)` | Ví dụ `in_person`, `online`; danh sách chính thức cần chốt |
| `fee_amount` | `DECIMAL(12,2)` | Phí khám tại thời điểm mở slot |
| `currency` | `CHAR(3)` | Mã tiền tệ ISO; mặc định nghiệp vụ có thể là `VND` |
| `status` | `VARCHAR(20)` | `available`, `booked`, `blocked`, `closed` |
| `created_at`, `updated_at` | `DATETIME` | Thời điểm tạo/cập nhật |

Ràng buộc/index đề xuất: `ends_at > starts_at`; index trên
(`doctor_id`, `starts_at`) và (`facility_id`, `starts_at`) để tìm lịch. Ngăn
slot chồng lấn của cùng bác sĩ cần kiểm tra trong nghiệp vụ tạo lịch; UNIQUE
đơn thuần trên thời điểm bắt đầu không ngăn được mọi trường hợp chồng lấn.

Khi đã có lịch hẹn, không sửa âm thầm giờ/cơ sở/bác sĩ của slot. Thay đổi lịch
nên đi qua quy trình hủy/đổi có ghi lịch sử để lịch sử khám không bị biến dạng.

### 3.8 `appointments` — lịch hẹn

Là bản ghi trung tâm cho xác nhận, lịch sắp tới, lịch sử, hủy và đổi lịch.
Lý do khám là dữ liệu do người dùng cung cấp; chỉ yêu cầu trường này nếu quy
trình thật sự cần.

| Trường | Kiểu gợi ý | Ràng buộc / ý nghĩa |
|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK |
| `booking_code` | `VARCHAR(32)` | UNIQUE; mã tra cứu/hiển thị cho người bệnh |
| `booked_by_account_id` | `BIGINT UNSIGNED` | FK → `user_accounts.id`; người thao tác đặt lịch |
| `patient_profile_id` | `BIGINT UNSIGNED` | Hồ sơ người thực sự đi khám |
| `slot_id` | `BIGINT UNSIGNED` | FK → `doctor_slots.id`; slot được chọn |
| `reason_for_visit` | `VARCHAR(500)` | NULL; lý do khám nếu thu thập |
| `fee_amount` | `DECIMAL(12,2)` | Ảnh chụp phí đã xác nhận, không đổi khi bảng slot cập nhật |
| `currency` | `CHAR(3)` | Ảnh chụp loại tiền |
| `status` | `VARCHAR(20)` | `confirmed`, `cancelled`, `completed`, `no_show` |
| `confirmed_at` | `DATETIME` | Thời điểm xác nhận |
| `cancelled_at` | `DATETIME` | NULL; thời điểm hủy |
| `cancellation_reason` | `VARCHAR(500)` | NULL; lý do hủy nếu quy trình yêu cầu |
| `created_at`, `updated_at` | `DATETIME` | Thời điểm tạo/cập nhật |

`slot_id` là dữ liệu về lịch khám đã chọn; `fee_amount`/`currency` là snapshot
để khoản phí đã xác nhận không đổi theo giá của slot về sau. Chưa có bước thanh
toán trong hai frame, do đó khoản phí này **không đồng nghĩa** với hóa đơn hay
giao dịch thu tiền.

### 3.9 `appointment_events` — lịch sử thay đổi lịch hẹn

Ghi nhận ai và khi nào xác nhận, đổi hoặc hủy lịch. Bảng này hỗ trợ minh bạch
trạng thái, xử lý tranh chấp và truy vết lịch sử thay đổi.

| Trường | Kiểu gợi ý | Ràng buộc / ý nghĩa |
|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK |
| `appointment_id` | `BIGINT UNSIGNED` | FK → `appointments.id` |
| `actor_account_id` | `BIGINT UNSIGNED` | NULL nếu thao tác bởi hệ thống; nếu không FK → tài khoản |
| `event_type` | `VARCHAR(30)` | `confirmed`, `rescheduled`, `cancelled`, `completed`, `no_show` |
| `old_slot_id` | `BIGINT UNSIGNED` | NULL; slot trước khi đổi |
| `new_slot_id` | `BIGINT UNSIGNED` | NULL; slot mới sau khi đổi |
| `old_status` | `VARCHAR(20)` | NULL; trạng thái trước thay đổi |
| `new_status` | `VARCHAR(20)` | NULL; trạng thái sau thay đổi |
| `created_at` | `DATETIME` | Thời điểm ghi sự kiện |

Nên coi event là lịch sử chỉ-ghi-thêm; không đưa chẩn đoán hay nội dung bệnh án
vào ghi chú sự kiện.

### 3.10 `notifications` — thông báo

Hỗ trợ xác nhận/nhắc lịch, đúng với nhu cầu nhắc hẹn và khu vực thông báo trong
Research. Gửi SMS/email là tích hợp ngoài; bảng này chỉ quản lý trạng thái gửi
của ứng dụng.

| Trường | Kiểu gợi ý | Ràng buộc / ý nghĩa |
|---|---|---|
| `id` | `BIGINT UNSIGNED` | PK |
| `account_id` | `BIGINT UNSIGNED` | FK → `user_accounts.id`; người nhận |
| `appointment_id` | `BIGINT UNSIGNED` | NULL; FK → `appointments.id` nếu gắn với lịch |
| `type` | `VARCHAR(30)` | Ví dụ `booking_confirmed`, `appointment_reminder`, `appointment_cancelled` |
| `channel` | `VARCHAR(20)` | `in_app`, `sms`, `email` |
| `status` | `VARCHAR(20)` | `queued`, `sent`, `failed` |
| `scheduled_at` | `DATETIME` | NULL; thời điểm dự kiến gửi |
| `sent_at` | `DATETIME` | NULL; thời điểm gửi thành công |
| `read_at` | `DATETIME` | NULL; dùng cho thông báo trong ứng dụng |
| `created_at` | `DATETIME` | Thời điểm tạo |

## 4. Quy tắc nghiệp vụ quan trọng

1. **Đặt lịch nguyên tử:** bắt đầu transaction, khóa dòng `doctor_slots` được
   chọn (`SELECT ... FOR UPDATE`), xác nhận slot còn `available`, tạo lịch hẹn,
   cập nhật slot thành `booked`, ghi event và commit. Nếu đã bị người khác đặt,
   rollback và trả lỗi để người dùng chọn slot/bác sĩ khác.
2. **Không đặt trùng:** chỉ cho phép tối đa một lịch hẹn chưa hủy trên mỗi slot.
   Việc khóa và cập nhật slot phải được thực hiện trong cùng transaction; cân
   nhắc thêm constraint/index phù hợp với phiên bản MySQL/MariaDB đã chọn.
3. **Đổi lịch:** trong một transaction, khóa slot cũ và slot mới, kiểm tra slot
   mới còn trống, cập nhật lịch hẹn, giải phóng slot cũ, giữ chỗ slot mới và ghi
   event `rescheduled`. Nếu bất kỳ bước nào thất bại thì rollback toàn bộ.
4. **Hủy lịch:** chỉ chuyển lịch hợp lệ sang `cancelled`, giải phóng slot và ghi
   event nếu slot còn trong tương lai và chính sách cho phép. Slot đã qua giờ
   khám không được mở lại; chuyển sang `closed`. Cần chốt chính sách thời hạn
   hủy/đổi và quyền hủy trước khi triển khai.
   Slot `available` đã quá giờ cũng cần được chuyển sang `closed` bởi tác vụ
   định kỳ hoặc được loại khỏi truy vấn lịch trống.
5. **Tái khám:** có thể truy vấn bác sĩ từ lịch sử đã hoàn tất và chọn slot mới;
   không biến lịch cũ thành lịch mới.
6. **Kết quả/đăng nhập lỗi:** lỗi xác thực hoặc slot vừa bị chiếm là phản hồi của
   thao tác, không nhất thiết tạo một lịch hẹn `failed`. Chỉ lưu booking-attempt
   nếu sau này có yêu cầu vận hành/chống gian lận rõ ràng.
7. **Phí:** hiển thị phí trước khi xác nhận và lưu snapshot vào lịch hẹn. Không
   tạo bảng thanh toán cho đến khi có luồng thanh toán, hoàn tiền và đối soát.
8. **Lịch sử:** lịch sắp tới và lịch sử khám là các truy vấn trên `appointments`
   theo trạng thái/thời gian, không cần sao chép thành các bảng riêng.

## 5. Mở rộng sau MVP: hồ sơ khám

User Flow liệt kê các mục **Lịch sử khám**, **Kết quả xét nghiệm**, **Kết quả
điều trị** và **Kê thuốc**. Đây là các vùng nghiệp vụ khác nhau; không nên nhét
nội dung y tế vào `appointments`. Có thể mở rộng sau khi chốt ai tạo/xem dữ liệu,
quy trình duyệt, tệp đính kèm và thời hạn lưu:

```mermaid
erDiagram
    APPOINTMENT ||--o| MEDICAL_ENCOUNTER : may_create
    MEDICAL_ENCOUNTER ||--o{ LAB_RESULT : has
    MEDICAL_ENCOUNTER ||--o{ TREATMENT_RECORD : documents
    MEDICAL_ENCOUNTER ||--o{ PRESCRIPTION : issues
    PRESCRIPTION ||--|{ PRESCRIPTION_ITEM : contains
```

| Bảng đề xuất | Trường lõi gợi ý | Ý nghĩa / điều cần xác nhận |
|---|---|---|
| `medical_encounters` | `id`, `appointment_id` UNIQUE, `started_at`, `ended_at`, `created_at` | Một lịch có tối đa một lượt khám trong mô hình đơn giản; cần xác nhận khám nhiều chuyên khoa/lượt trong cùng lịch có xảy ra không |
| `lab_results` | `id`, `encounter_id`, `test_name`, `result_value`, `unit`, `reference_range`, `result_at`, `file_id` | Kết quả xét nghiệm; định dạng kết quả và tệp do cơ sở y tế cung cấp cần thống nhất |
| `treatment_records` | `id`, `encounter_id`, `summary`, `recorded_at`, `file_id` | Nội dung/kết quả điều trị; cần xác định cấu trúc và người có quyền ghi |
| `prescriptions` | `id`, `encounter_id`, `issued_at`, `status`, `instructions` | Đơn thuốc do người có thẩm quyền kê; quy tắc hiệu lực/chỉnh sửa cần xác định |
| `prescription_items` | `id`, `prescription_id`, `medication_name`, `dosage`, `route`, `frequency`, `duration_days`, `instructions` | Chi tiết từng thuốc; chưa giả định có danh mục thuốc chuẩn |
| `medical_files` (nếu cần) | `id`, `owner_profile_id`, `storage_key`, `mime_type`, `uploaded_at` | Metadata tệp; nội dung nên lưu trong kho tệp riêng, không lưu blob trực tiếp vào bảng nghiệp vụ nếu không có yêu cầu |

Đây là gợi ý mở rộng, không phải kết luận về cấu trúc bệnh án. Cần xem wireframe
chi tiết và yêu cầu nghiệp vụ/pháp lý trước khi chốt các cột sức khỏe.

## 6. Chỉ mục, xóa dữ liệu và bảo mật

- UNIQUE: `user_accounts.phone`, `user_accounts.email` (khi khác NULL),
  `specialties.name`, `doctor_specialties(doctor_id, specialty_id)`,
  `appointments.booking_code`.
- Index tìm kiếm: `doctor_slots(doctor_id, starts_at)`,
  `doctor_slots(facility_id, starts_at)`, `appointments(patient_profile_id, status)`,
  `appointments(booked_by_account_id, created_at)`,
  `notifications(account_id, status, scheduled_at)`.
- Dùng `RESTRICT`/soft-delete cho bác sĩ, cơ sở, hồ sơ và slot đã có lịch sử;
  tránh cascade xóa lịch hẹn, event hoặc dữ liệu khám ngoài ý muốn.
- Hạn chế quyền truy cập theo tài khoản và hồ sơ được quản lý. Lịch sử truy cập
  dữ liệu y tế cần được xem xét khi triển khai phần mở rộng.
- Mã hóa truyền tải và bảo vệ dữ liệu nhạy cảm khi lưu trữ; không ghi mật khẩu,
  lý do khám chi tiết, kết quả xét nghiệm hoặc nội dung đơn thuốc vào log/thông
  báo không cần thiết.
- Các cột `reason_for_visit`, ngày sinh, kết quả xét nghiệm và đơn thuốc là dữ
  liệu nhạy cảm; chỉ thu thập phần cần thiết và chốt quyền truy cập/thời hạn lưu.

## 7. Quyết định còn mở trước khi viết migration

1. Phiên bản MySQL/MariaDB, cách quản lý migration và kiểu PK chuẩn của server.
2. Số điện thoại có bắt buộc không; email có thể bỏ trống không; chính sách xác
   minh tài khoản và khôi phục mật khẩu.
3. Có hỗ trợ hồ sơ người thân trong MVP không; quan hệ nào được phép và cách ủy
   quyền nếu người quản lý hồ sơ khác người đi khám.
4. Danh mục hình thức khám, cơ sở, múi giờ, thời lượng slot, chính sách phí và
   quy tắc đổi/hủy.
5. Có cần thanh toán, hóa đơn, hoàn tiền hoặc tích hợp SMS/email không.
6. Phạm vi, nguồn cấp, người có quyền cập nhật và chính sách lưu trữ của hồ sơ
   khám, kết quả xét nghiệm/điều trị và đơn thuốc.

Cho đến khi các quyết định này được chốt, ERD MVP là nền tảng thảo luận và thiết
kế API, không phải chỉ thị tạo bảng production.
