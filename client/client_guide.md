# MediCare – Tài liệu kiến trúc Frontend

## 1. Tổng quan

Thư mục `client/` chứa toàn bộ mã nguồn giao diện người dùng (Frontend) của dự án MediCare.

Dự án sử dụng mô hình **Feature-based Architecture kết hợp Shared Layer**, nhằm tổ chức mã nguồn theo từng nhóm chức năng nghiệp vụ, phân chia trách nhiệm rõ ràng và thuận tiện cho việc bảo trì, mở rộng.

### Công nghệ sử dụng

- HTML5
- CSS3
- TypeScript
- Vite
- Native DOM API
- Fetch API

### Giới hạn công nghệ

- Không sử dụng các Framework Frontend như React, Vue, Angular.
- Không tự ý thêm thư viện hoặc gói phụ thuộc không cần thiết.
- Ưu tiên sử dụng các tính năng có sẵn của JavaScript và TypeScript.
- Sử dụng `document.createElement()` để tạo phần tử DOM, không sử dụng `innerHTML`.
- Tuân thủ cấu trúc thư mục và quy ước lập trình đã thống nhất.

---

## 2. Cấu trúc thư mục

```text
client/
│
├── index.html
├── login.html
│
├── src/
│   │
│   ├── main.ts
│   │
│   ├── features/
│   │   │
│   │   ├── auth/
│   │   │   ├── components/
│   │   │   ├── authService.ts
│   │   │   ├── authTypes.ts
│   │   │   ├── authValidation.ts
│   │   │   ├── authForm.ts
│   │   │   ├── authMode.ts
│   │   │   └── index.ts
│   │   │
│   │   ├── patients/
│   │   │   ├── components/
│   │   │   ├── patientService.ts
│   │   │   ├── patientTypes.ts
│   │   │   ├── patientPage.ts
│   │   │   └── index.ts
│   │   │
│   │   ├── doctors/
│   │   │   ├── components/
│   │   │   ├── doctorService.ts
│   │   │   ├── doctorTypes.ts
│   │   │   ├── doctorPage.ts
│   │   │   └── index.ts
│   │   │
│   │   ├── appointments/
│   │   │   ├── components/
│   │   │   ├── appointmentService.ts
│   │   │   ├── appointmentTypes.ts
│   │   │   ├── appointmentPage.ts
│   │   │   └── index.ts
│   │   │
│   │   └── dashboard/
│   │       ├── components/
│   │       ├── dashboardService.ts
│   │       ├── dashboardTypes.ts
│   │       ├── dashboardPage.ts
│   │       └── index.ts
│   │
│   ├── services/
│   │   ├── apiClient.ts
│   │   ├── apiTypes.ts
│   │   └── authInterceptor.ts
│   │
│   ├── components/
│   │   ├── header.ts
│   │   ├── sidebar.ts
│   │   ├── modal.ts
│   │   ├── button.ts
│   │   ├── loading.ts
│   │   └── notification.ts
│   │
│   ├── types/
│   │   ├── commonTypes.ts
│   │   └── paginationTypes.ts
│   │
│   ├── utils/
│   │   ├── dateUtils.ts
│   │   ├── formatUtils.ts
│   │   └── domUtils.ts
│   │
│   └── styles/
│       ├── base.css
│       ├── variables.css
│       ├── layout.css
│       └── components.css
│
├── public/
│   ├── images/
│   └── icons/
│
├── .github/
│   └── copilot-instructions.md
│
├── clientguide.md
├── README.md
├── vite.config.ts
├── tsconfig.json
├── package.json
├── package-lock.json
└── .gitignore
```

**Lưu ý:** Đây là cấu trúc định hướng. Không bắt buộc phải tạo tất cả thư mục và file ngay từ đầu. Chỉ tạo khi chức năng tương ứng thực sự cần thiết.

---

## 3. Trách nhiệm của từng thư mục

### 3.1. `main.ts` – Điểm khởi chạy ứng dụng

Đây là file khởi tạo ứng dụng Frontend.

Trách nhiệm:
- Khởi tạo ứng dụng.
- Import các CSS toàn cục.
- Khởi tạo trang hoặc chức năng tương ứng.
- Không chứa toàn bộ logic nghiệp vụ của ứng dụng.

### 3.2. `features/` – Các chức năng nghiệp vụ

Đây là thư mục quan trọng nhất trong kiến trúc Frontend.

Mỗi thư mục con đại diện cho một nhóm chức năng nghiệp vụ độc lập.

| Thư mục | Chức năng |
|---|---|
| `auth/` | Đăng nhập, đăng ký và xác thực |
| `patients/` | Quản lý bệnh nhân |
| `doctors/` | Quản lý bác sĩ |
| `appointments/` | Quản lý lịch hẹn |
| `dashboard/` | Trang tổng quan và thống kê |

Các thành phần bên trong mỗi chức năng:

| Thành phần | Trách nhiệm |
|---|---|
| `components/` | Thành phần giao diện chỉ sử dụng trong chức năng đó |
| `*Service.ts` | Thực hiện các thao tác API liên quan đến chức năng |
| `*Types.ts` | Khai báo kiểu dữ liệu riêng của chức năng |
| `*Page.ts` | Khởi tạo và điều phối giao diện của trang |
| `*Validation.ts` | Kiểm tra dữ liệu đầu vào |
| `index.ts` | Xuất các thành phần cần thiết của chức năng |

Không bắt buộc mỗi chức năng phải có đầy đủ các file trên. Chỉ tạo file khi có nhu cầu thực tế.

### 3.3. `services/` – Tầng giao tiếp với hệ thống bên ngoài

Chứa các thành phần dùng chung phục vụ việc giao tiếp với Backend.

| File | Trách nhiệm |
|---|---|
| `apiClient.ts` | Quản lý request HTTP, headers, response và lỗi HTTP |
| `apiTypes.ts` | Khai báo kiểu dữ liệu request và response dùng chung |
| `authInterceptor.ts` | Xử lý token và thông tin xác thực nếu cần |

**Quy tắc:** Các thao tác HTTP dùng chung phải được tập trung thông qua API Client. Không để từng component tự triển khai lặp lại logic gửi request.

Các thao tác API thuộc nghiệp vụ cụ thể phải nằm trong Service tương ứng của Feature.

### 3.4. `components/` – Thành phần giao diện dùng chung

Chứa các thành phần giao diện có khả năng tái sử dụng ở nhiều chức năng.

Ví dụ:

- `header.ts`: Thanh tiêu đề.
- `sidebar.ts`: Thanh điều hướng.
- `modal.ts`: Hộp thoại.
- `button.ts`: Nút dùng chung.
- `loading.ts`: Trạng thái tải dữ liệu.
- `notification.ts`: Thông báo kết quả thao tác.

**Quy tắc:** Component chỉ phục vụ một chức năng phải đặt trong `components/` của Feature tương ứng. Chỉ đưa component ra thư mục dùng chung khi có nhu cầu tái sử dụng thực tế.

### 3.5. `types/` – Kiểu dữ liệu dùng chung

Chứa các khai báo kiểu dữ liệu được sử dụng ở nhiều chức năng.

Ví dụ:

- `commonTypes.ts`: Các kiểu dữ liệu chung.
- `paginationTypes.ts`: Kiểu dữ liệu phân trang.

Các kiểu dữ liệu chỉ phục vụ một chức năng phải được đặt trong Feature tương ứng.

### 3.6. `utils/` – Các hàm tiện ích

Chứa các hàm độc lập, có thể tái sử dụng và không phụ thuộc vào một nghiệp vụ cụ thể.

Ví dụ:

- `dateUtils.ts`: Xử lý và định dạng ngày tháng.
- `formatUtils.ts`: Định dạng số, tiền tệ và chuỗi.
- `domUtils.ts`: Các thao tác DOM dùng chung.

Không sử dụng thư mục này để chứa những logic nghiệp vụ chưa xác định được vị trí.

### 3.7. `styles/` – CSS toàn ứng dụng

| File | Trách nhiệm |
|---|---|
| `base.css` | Thiết lập CSS cơ bản và reset |
| `variables.css` | Khai báo màu sắc, font chữ, khoảng cách và biến CSS |
| `layout.css` | Bố cục tổng thể |
| `components.css` | Giao diện các component dùng chung |

CSS chỉ phục vụ một chức năng có thể đặt trực tiếp trong thư mục Feature tương ứng.

### 3.8. `public/` – Tài nguyên tĩnh

Chứa các tài nguyên được sử dụng trực tiếp trong ứng dụng.

Ví dụ:
- Hình ảnh.
- Biểu tượng.
- Các tài nguyên tĩnh khác.

---

## 4. Nguyên tắc tổ chức kiến trúc

### 4.1. Tổ chức theo chức năng nghiệp vụ

- Mã nguồn phải được phân chia theo từng nhóm chức năng.
- Logic riêng của chức năng phải nằm trong Feature tương ứng.
- Không trộn lẫn logic của các chức năng khác nhau.
- Ưu tiên tính độc lập giữa các Feature.

### 4.2. Phân chia trách nhiệm

- Component chịu trách nhiệm hiển thị và tương tác với người dùng.
- Service của Feature chịu trách nhiệm thực hiện các thao tác API thuộc nghiệp vụ.
- API Client chịu trách nhiệm giao tiếp HTTP.
- Types định nghĩa cấu trúc dữ liệu.
- Utils chứa các hàm tiện ích độc lập.

Không gộp quá nhiều trách nhiệm vào một file.

### 4.3. Quy tắc phụ thuộc giữa các tầng

- Feature được phép sử dụng `services/`, `components/`, `types/` và `utils/`.
- Các thư mục dùng chung không được phụ thuộc ngược vào Feature.
- Hạn chế sự phụ thuộc trực tiếp giữa các Feature.
- Tránh tạo vòng lặp phụ thuộc (Circular Dependency).
- Chỉ tách logic dùng chung khi thực sự có nhu cầu tái sử dụng.

### 4.4. Xử lý dữ liệu bất đồng bộ

- Sử dụng `async/await` cho các thao tác bất đồng bộ.
- Xử lý đầy đủ các trạng thái: Loading, Success, Empty và Error khi phù hợp.
- Không bỏ qua các Promise bị từ chối mà không xử lý.
- Tập trung logic giao tiếp HTTP tại API Client.
- Khai báo TypeScript Types cho dữ liệu request và response.
- Không mặc định rằng TypeScript có thể tự xác thực dữ liệu JSON nhận được từ Backend khi chạy thực tế.

### 4.5. Hạn chế trừu tượng hóa không cần thiết

- Không tự ý tạo thêm các tầng, lớp hoặc Design Pattern khi chưa có nhu cầu.
- Không sử dụng Global State Management nếu chưa có vấn đề thực tế cần giải quyết.
- Không chia nhỏ code một cách hình thức.
- Ưu tiên giải pháp đơn giản, dễ đọc và dễ bảo trì.

---

## 5. Quy ước đặt tên

| Thành phần | Quy ước | Ví dụ |
|---|---|---|
| Tên file | camelCase | `patientService.ts` |
| Biến | camelCase | `patientList` |
| Hàm | camelCase | `getPatients()` |
| Interface | PascalCase | `PatientResponse` |
| Type | PascalCase | `AppointmentStatus` |
| Class | PascalCase | `ApiClient` |
| Hằng số toàn cục | UPPER_SNAKE_CASE | `API_BASE_URL` |
| CSS Class | kebab-case | `patient-card` |

### Quy tắc TypeScript

- Bật chế độ kiểm tra kiểu nghiêm ngặt (`strict`).
- Hạn chế sử dụng `any`, chỉ sử dụng khi có lý do hợp lý.
- Khai báo rõ kiểu tham số và kiểu trả về của hàm khi cần thiết.
- Sử dụng `interface` hoặc `type` nhất quán theo mục đích.
- Sử dụng `import type` khi chỉ import kiểu dữ liệu.
- Xử lý rõ các trường hợp dữ liệu có thể là `null` hoặc `undefined`.

### Quy tắc CSS

- Thống nhất quy tắc đặt tên CSS Class.
- Khai báo màu sắc, khoảng cách và kiểu chữ dùng chung bằng CSS Variables.
- Hạn chế lặp lại các đoạn CSS.
- CSS riêng của Feature phải được tổ chức phù hợp với Feature đó.

---

## 6. Quy trình kiểm tra chất lượng

Trước khi gửi code lên GitHub, mỗi thành viên cần:

1. Kiểm tra code có tuân thủ cấu trúc kiến trúc đã thống nhất không.
2. Kiểm tra các thay đổi có nằm trong phạm vi công việc được giao không.
3. Chạy kiểm tra kiểu dữ liệu TypeScript.
4. Chạy Build để kiểm tra khả năng biên dịch ứng dụng.
5. Sửa các lỗi phát sinh trước khi Push code.

Các lệnh kiểm tra:

```bash
npm run typecheck
npm run build
npm start
```

---

## 7. Tiêu chí hoàn thành công việc (Definition of Done)

Một công việc Frontend được xem là hoàn thành khi:

- Chức năng đáp ứng đúng yêu cầu được giao.
- Code tuân thủ kiến trúc và quy ước của dự án.
- Không tự ý thêm thư viện hoặc công nghệ ngoài phạm vi cho phép.
- Không làm thay đổi các file không liên quan.
- Kiểm tra TypeScript không còn lỗi.
- Build ứng dụng thành công.
- Thành viên hiểu được đoạn code mình đã triển khai và có thể giải thích cách hoạt động.

---

## 8. Kết luận

Kiến trúc này được xây dựng nhằm hỗ trợ MediCare phát triển từng bước, đảm bảo mã nguồn có tổ chức và dễ mở rộng.

Các nguyên tắc quan trọng cần duy trì:

- Phân chia trách nhiệm rõ ràng.
- Thống nhất quy ước lập trình.
- Code dễ đọc, dễ hiểu và dễ bảo trì.
- Tái sử dụng component khi phù hợp.
- Duy trì tính độc lập giữa các chức năng.
- Tránh phát sinh sự phức tạp không cần thiết.

**Mục tiêu không phải xây dựng một kiến trúc lớn nhất, mà là xây dựng một kiến trúc mà tất cả thành viên đều có thể hiểu, duy trì và phát triển.**