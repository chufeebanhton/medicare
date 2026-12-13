# Các quyết định cần chốt theo vai trò (họp review tối 09/12/2026)

> **Trạng thái:** DRAFT | **Cập nhật:** 2026-12-09 | **Chủ sở hữu:** Vỹ

> [!NOTE]
> Mỗi người chỉ cần đọc mục của mình. Cột "Đề xuất" là gợi ý, không phải quyết định. Kết quả cuối cùng ghi vào `decision-log.md`.

## Bối cảnh ngắn

BE (Nguyên) có quyền quyết định về API, tài liệu QA điều chỉnh theo. Vỹ đã chốt 16 điểm xung đột giữa tài liệu BE và tài liệu QA (xem `decision-log.md`, D-01 đến D-19). Còn một số câu hỏi mới phát sinh khi áp dụng các quyết định đó, và một số việc cần người có thẩm quyền xác nhận.

## Tuấn (Leader / PO / SM)

| # | Cần chốt | Đề xuất |
|---|---|---|
| T1 | Xác nhận bằng văn bản: Sprint 1 chỉ có MVP-01 (chỉ đăng nhập), MVP-02 (chọn bác sĩ), MVP-03 (đặt lịch). Không có đăng ký, OTP, hủy lịch, đổi bác sĩ, thông báo | Xác nhận. Bảng tính hiện ghi "không đăng ký trong Sprint 1 trừ khi PO duyệt" (B3, D1) |
| T2 | Bảng `ErrorStatusMap` cuối cùng (tên mã lỗi và HTTP status), vì bổ sung `SLOT_TAKEN`, `DOCTOR_NOT_FOUND`, `VALIDATION_FAILED` | Dùng bộ mã của QA, bọc trong envelope của BE (C2, E5) |
| T3 | Quy tắc đặt lịch: bắt buộc `reason`? Giới hạn trong 7 ngày? | Sprint 1 không bắt buộc, mở rộng sau MVP (D1) |
| T4 | ~~`node:http` không dùng framework có phải quy định cứng của giảng viên không?~~ | **Đã chốt 09/12:** nhóm đã đồng ý dùng `node:http`, không framework (D-18). Đóng |
| T5 | Các file `dev-*` gộp vào `main` thế nào: một PR cho `AGENTS.md`, `DESIGN.md`, `.agents/skills`, PR `docs/` sau | Đồng ý tách hai PR |
| T6 | Có cho phép thư mục `.agents/skills` (tùy chọn, nhóm tự chọn dùng) không? | Cho phép, không bắt buộc |
| T7 | Có bắt buộc đăng nhập để xem danh sách bác sĩ? Nếu có thì MVP-01 không còn là tùy chọn | Bắt buộc (BE ghi 401). Sửa PRD (B4) |
| T8 | Chốt lại ngày bắt đầu và kết thúc Sprint (PRD ghi 01/12 đến 03/12) | Chốt trong buổi họp (D1) |
| T9 | Ký duyệt: tất cả ô v0.4 hiện chưa ký | Ký sau khi chốt các mục trên |

## Nguyên (BE)

| # | Cần chốt | Đề xuất |
|---|---|---|
| N1 | Cập nhật `api-design-final.md` và `data-model.md`: đánh dấu OTP, đăng ký, Schedule/capacity, thông báo, hủy, đổi bác sĩ là "ngoài Sprint 1" | Làm sau họp, ghi rõ trạng thái |
| N2 | **Định danh slot.** ERD đặt lịch theo `time_slot_id`, tài liệu QA theo `slotTime` ("09:00") | Body: `{doctorId, timeSlotId, date, patientName, note?}` (C3, C4) |
| N3 | **Endpoint danh sách slot.** Đề xuất cũ cần bảng Schedule (đã bỏ) | `GET /api/v1/doctors/{doctorId}/time-slots?date=YYYY-MM-DD`, mỗi slot có `available` hoặc `booked` (A2) |
| N4 | **Đăng nhập.** Chốt URL | `POST /api/v1/auth/sessions` (`{identifier, password}`), `DELETE /api/v1/auth/sessions/current`, `GET /api/v1/auth/me` (B2, B5) |
| N5 | **Cookie.** Tên, `HttpOnly`, `SameSite`, thời hạn. Client (5173) và server (3000) khác origin nên server cần CORS có credentials (origin cụ thể, không dùng `*`) | Chốt cấu hình, ghi vào tài liệu BE (B1) |
| N6 | **Chống đặt trùng** khi không có capacity: mỗi bác sĩ, ngày, giờ chỉ một lịch; lần hai trả 409 `SLOT_TAKEN` | Xác nhận |
| N7 | Enum `ErrorCode` đang ghi "không xóa, không gộp". Cần thêm mã mới (D-06) | Đồng ý thêm (C2) |
| N8 | `error.details` cho lỗi 422 theo từng trường: giữ tùy chọn? | Giữ tùy chọn |
| N9 | File vào của server: `src/main.ts` (D-14). Tài liệu cũ ghi `src/server.ts` | Dùng `main.ts`, sửa tài liệu |
| N10 | `POST /api/v1/test/reset` (QA quản lý, chỉ môi trường test) | Đồng ý |
| N11 | Id lịch hẹn dạng chuỗi `APT-xxx` (D-16) | Xác nhận |
| N17 | **Định dạng id** cho Bác sĩ và Bệnh nhân (cùng kiểu với lịch hẹn `APT-xxx`). Đề xuất của Vỹ: `DOC-xxx` cho bác sĩ, `PAT-xxx` cho bệnh nhân. Còn id của time slot? | Dùng `DOC-001`, `PAT-001`; id slot Nguyên đề xuất |
| N12 | Dòng DoD của BE trong bảng tính còn ghi "thêm zod" và "Bearer token" | Sửa theo D-11 và D-02 (D2) |
| N13 | **Schedule và capacity.** Có cần bảng `Schedule` (cờ ngày nghỉ) và `capacity` trong Sprint 1 không? Nếu sau này cần capacity, quy tắc chống đặt trùng đổi từ 409 sang đếm theo sức chứa | Sau MVP; giữ `doctor_id`, `date` trên slot (C7, C8) |
| N14 | **Lọc bác sĩ.** BE dùng `specialtyId` và `hospitalId`, sơ đồ ERD dùng chuỗi `specialty`, `hospital` | Dùng chuỗi `?specialty=` trong MVP (C8) |
| N15 | **Trạng thái bác sĩ** `ACTIVE`: ERD không có. Thêm cột `status` hay bỏ? | Bỏ trong MVP, hoặc một cột `status` |
| N16 | Sửa tài liệu BE: file vào là `server/src/main.ts` (không phải `server.ts`); `common.md` thiếu `{` ở `enum ErrorCode`; `common.md` chưa có trên máy một số thành viên | Nguyên sửa (C1, E3) |
| N18 | Sơ đồ thư mục `server/src/` (routes, controllers, services, repositories, ...) | Ghi vào `architecture.md` (A3) |
| N19 | MySQL: Sprint 2 dự kiến, chưa chốt công nghệ | Ghi "dự kiến MySQL, chưa chốt" (A4) |
| N20 | Đồng bộ ERD/UML với hợp đồng: Schedule, `capacity`, `status`, `reason`, `dob`, `gender`; hoặc ghi rõ phần để sau MVP | Theo D-07, D-17 |

## Ly (FE)

| # | Cần chốt | Đề xuất |
|---|---|---|
| L1 | Gọi API có cookie: `credentials: 'include'` ở mọi request | Xác nhận |
| L2 | Ô nhập số điện thoại trong form đặt lịch (`patient-phone-input`): bỏ hay giữ tùy chọn? ERD không có trường này | Bỏ cho MVP |
| L3 | Form đặt lịch chỉ có tên bệnh nhân và ghi chú (theo sơ đồ), không có ngày sinh, giới tính | Xác nhận với Khoa và Lộc |
| L4 | Định dạng ngày giờ `YYYY-MM-DD` và `HH:mm` (+07:00) | Xác nhận |
| L5 | Màn hình Đăng ký trong Figma vẫn còn, và client đã có trang đăng nhập/đăng ký với lịch. MVP chỉ đăng nhập | Ẩn hoặc đánh dấu "sau MVP" |
| L6 | Các tham chiếu `MOCK_DOCTORS`, `createAppointment` trong bản spec UI đã cũ | Cập nhật sau khi Nguyên chốt hợp đồng API |
| L7 | `slot-btn-{time}` hay theo `slotId`? (C4) | Chốt cùng N2 |
| L8 | Hiển thị lỗi trên `#error-banner` theo bảng mã lỗi cuối cùng | Theo T2 |
| L9 | Địa chỉ API: `VITE_API_BASE_URL` (mặc định `http://localhost:3000`) hay cách khác? | Dùng `VITE_API_BASE_URL` |

## Khoa (BA)

| # | Cần chốt | Đề xuất |
|---|---|---|
| K1 | PRD v1.0 và test plan vẫn ghi regex 10 chữ số và kiểm tra đầu số nhà mạng (UT-03) | Chuyển thành gợi ý, MVP dùng quy tắc đơn giản |
| K2 | Quy tắc email, số điện thoại, mật khẩu cho MVP (D-12): trim, bắt buộc, số điện thoại 10 số bắt đầu bằng 0, mật khẩu không rỗng, tên 2 đến 80 ký tự (chờ xác nhận) | Chỉ kiểm tra không rỗng và định dạng cơ bản |
| K3 | Luồng nghiệp vụ: Đăng nhập, Danh sách bác sĩ, Chọn bác sĩ, Chọn giờ trống, Đồng ý | Xác nhận luồng, tài liệu liên quan cập nhật theo |
| K4 | Định dạng ngày giờ cùng Ly | Xem L4 |
| K5 | Cập nhật BR-01 trong PRD (mỗi khung giờ một lịch) cho khớp quy tắc chống đặt trùng (C7) | Theo N6 |
| K6 | Viết lại PRD/SRS theo quyết định tối nay (bản v1.0 đã cũ) | Sau họp |

## Lộc (UI/UX)

| # | Cần chốt | Đề xuất |
|---|---|---|
| U1 | Màu chính: `#0A7385` hay `#0B4A57`? DESIGN.md và spec UI đang khác nhau | Lộc chọn, ghi vào DESIGN.md |
| U2 | Phần nào của DESIGN.md còn thiếu hoặc cần chỉnh? (bản hiện tại làm xong một phần) | Lộc rà soát |
| U3 | Bỏ màn hình Đăng ký khỏi luồng MVP; thêm trạng thái lỗi `SLOT_TAKEN` cho màn chọn giờ | Xác nhận |
| U4 | Điền các mục `[TBD]` trong `DESIGN.md`: màu phụ, màu lỗi và nền lỗi, trạng thái disabled, font nội dung, bo góc, đổ bóng popup, breakpoint | Lộc điền |
| U5 | Khung giờ đã đặt: dấu hiệu nhận biết ngoài màu (nhãn hoặc biểu tượng) | Thêm nhãn "Đã đặt" |

## Vỹ (QA)

| # | Việc | Ghi chú |
|---|---|---|
| V1 | Viết lại Hướng dẫn QA thành v0.5, chỉ phần QA, liên kết đến tài liệu BE | Chờ kết quả họp |
| V2 | Viết lại test plan theo hợp đồng API của BE (MVP, endpoint, test) | Sau khi N2 đến N6 được chốt |
| V3 | Cập nhật tài liệu FE spec và contracts v2.0 | Sau họp |
| V4 | ~~Chuyển các tài liệu còn lại sang Markdown~~ | **Bỏ:** tài liệu đã ở dạng Markdown |
| V5 | Đẩy `AGENTS.md`, `DESIGN.md`, `.agents/skills` lên nhánh cá nhân; mở PR sau khi nhóm review | Theo kế hoạch |
| V6 | Chuyển các bản v1.0 sang `docs/archive/` hoặc chuyển thành `.md` hiện hành (E1) | Theo kết quả họp |
| V7 | `ci.yml`: Playwright khởi động cả server (3000) và client (5173) | Làm cùng V2 |
| V8 | Sau tối nay: cập nhật `AGENTS.md` cho khớp quyết định (xác thực, response, đường dẫn, mã lỗi) | Sau họp |

## Thứ tự nên hỏi tối nay

1. T1 (phạm vi Sprint 1), vì mọi thứ khác phụ thuộc.
2. N2, N3, N4, N5, N6 (hợp đồng API và cookie).
3. T2 và N7 (mã lỗi).
4. L2, L3, U1 (form đặt lịch và màu chính).
5. Còn lại ghi nhận, làm sau.
