# Open conflicts: quyết định BE vs tài liệu hiện có

> **Trạng thái:** DRAFT | **Cập nhật:** 2026-12-09 | **Chủ sở hữu:** Vỹ

Chờ nhóm giải quyết trong buổi review.
Nguyên tắc: BE có quyền quyết định. Cột "BE ruling" là điều BE đã ghi trong tab "BE & QA ROLES" (v0.4) hoặc BE handoff. Nếu chính BE ghi hai điều khác nhau thì cột này ghi "BE tự mâu thuẫn" và BE cần chọn một.
Sau khi chốt: cập nhật tài liệu tương ứng, rồi chuyển dòng sang mục "Đã chốt" ở cuối. Các quyết định D-01 đến D-19 nằm ở [decision-log.md](../00_Decisions/decision-log.md); các quyết định này chưa được Tuấn và Nguyên xác nhận.

Nguồn viết tắt:
- SHEET = Google Sheet "Medicare All in One", tab BE & QA ROLES (v0.4, chưa ai ký)
- HANDOFF = architecture.md, api-design-final.md, data-model.md, api-contracts/common.md (BE, nhánh `dev-nguyen`, 2026-12-08)
- V1 = bộ docx v1.0 (PRD/SRS, API Contracts, UI Selector Spec, QA Test Plan, Git Runbook)
- AGENTS = AGENTS.md hiện tại trong repo

## A. Kiến trúc và truyền tải

| # | Chủ đề | BE ruling | Mâu thuẫn với | Đề xuất xử lý | Chủ |
|---|---|---|---|---|---|
| A2 | API là hàm hay endpoint | SHEET: endpoint REST; Doctor/Schedule/Appointment/Notification còn PROPOSED | HANDOFF: API là hàm (`registerPatient()`, `getDoctors()`, ...) | BE chốt bảng ánh xạ hàm → endpoint, ghi vào `api-design-final.md` | BE |
| A3 | Cấu trúc thư mục server | SHEET: `server.ts, routes/, controllers/, services/, repositories/, schemas/, errors/, utils/, types/, data/` | HANDOFF: 4 tầng UI/API/Service/Repository (không có controllers/routes). Mã thật: `server/src/main.ts` chỉ có 1 dòng | Thống nhất 1 sơ đồ; ghi vào `architecture.md` | BE |
| A4 | Mock data hay MySQL | SHEET: Sprint 1 in-memory; MySQL Sprint 2 | SHEET cũng ghi "chưa chốt công nghệ database" nhưng lại nêu `mysql2`, `.env` | Giữ "Sprint 2: dự kiến MySQL, chưa chốt" | BE |

## B. Xác thực

| # | Chủ đề | BE ruling | Mâu thuẫn với | Đề xuất xử lý | Chủ |
|---|---|---|---|---|---|
| B4 | Có bắt buộc đăng nhập để xem bác sĩ | SHEET changelog: `GET doctors`, `slots` cần đăng nhập (401) | V1 PRD: MVP-01 đăng nhập là OPTIONAL, luồng chính có thể vào thẳng danh sách bác sĩ | Nếu bắt buộc đăng nhập thì MVP-01 không còn optional; sửa PRD | PO + BE |

## C. Hợp đồng dữ liệu

| # | Chủ đề | BE ruling | Mâu thuẫn với | Đề xuất xử lý | Chủ |
|---|---|---|---|---|---|
| C2 | Mã lỗi | SHEET: `INVALID_OTP, OTP_EXPIRED, PHONE_ALREADY_EXISTS, INVALID_VERIFICATION_TOKEN, VERIFICATION_TOKEN_EXPIRED, INVALID_CREDENTIALS, UNAUTHORIZED, VALIDATION_ERROR, DOCTOR_NOT_FOUND, INVALID_ID`; HANDOFF: `ALTERNATIVE_DOCTOR_NOT_FOUND` | V1 (7 mã): `INVALID_INPUT, EMPTY_CREDENTIALS, INVALID_CREDENTIALS, DOCTOR_NOT_FOUND, DOCTOR_INACTIVE, SLOT_TAKEN, APPOINTMENT_NOT_FOUND`. PRD, QA plan (UT-05, UT-07, E2E) đều kiểm `SLOT_TAKEN`; SHEET không có mã này (đầy chỗ tính theo capacity) | Gộp thành 1 danh sách trong Common Contract. BE chốt `SLOT_TAKEN` còn dùng không; QA sẽ sửa test theo | BE |
| C4 | Định dạng ngày giờ, ID khung giờ | SHEET: `YYYY-MM-DD` / `HH:mm` (đề xuất); khung giờ có `slotId` | V1 selector: `slot-btn-09-00` (theo giờ), V1 Doctor có `availableSlots: string[]` | Chốt BA (Khoa) xác nhận; nếu dùng `slotId` thì đổi `data-testid` | BE + BA |
| C6 | Trạng thái lịch hẹn | HANDOFF/SHEET: `PENDING → CONFIRMED`, thêm `CANCELLED, COMPLETED, REJECTED` | V1: chỉ `CONFIRMED | CANCELLED`; QA UT-06 kỳ vọng `CONFIRMED` ngay | Theo BE; QA sửa UT-06 | QA |
| C8 | Mô hình Doctor | HANDOFF: lọc theo `specialtyId`, `hospitalId`; `ACTIVE` | V1: `specialty`, `hospital` là chuỗi; `isActive: boolean` | Theo BE; `data-model.md` hiện chỉ là placeholder, BE cần điền | BE |

## D. Phạm vi

| # | Chủ đề | BE ruling | Mâu thuẫn với | Đề xuất xử lý | Chủ |
|---|---|---|---|---|---|
| D3 | Thông báo `type` / `channel` | Chưa chốt | Không có | Giữ PENDING | BE |

## E. Tài liệu và quy trình

| # | Chủ đề | Hiện trạng | Đề xuất xử lý | Chủ |
|---|---|---|---|---|
| E1 | Phiên bản tài liệu | SHEET nhắc `Medicare_BE_QA_Guidelines_v0.4.docx` và `Medicare_API_Contracts_MockData_v2.0.docx`, đều không có trong repo. Repo chỉ có bản v1.0 (đã cũ). AGENTS nhắc "guidelines doc" và `DEC-01..06`, chưa tìm thấy | Đưa bản v0.4 / v2.0 vào `docs/` (dạng `.md`), chuyển v1.0 vào `docs/archive/` | QA + BE |
| E4 | Test | SHEET: `auth.service.test.ts`, `appointment.service.test.ts`, `tsconfig.test.json`, `/api/test/reset`; V1 QA plan: UT-01..10 theo hàm `validatePatientInput`, `createAppointment`, ... | Viết lại QA plan theo hợp đồng BE sau khi C1-C3 chốt | QA |
| E5 | Ký duyệt | Tất cả ô v0.4 chưa ký; PO còn phải chốt ErrorStatusMap, quy định no-framework, ngày Sprint 1 | Đưa vào buổi review | PO |

## Đã chốt
| # | Quyết định | Căn cứ |
| --- | --- | --- |
| A1 | Nhóm chọn `node:http`, không framework; BE đã ghi trong `architecture.md` (nhánh `dev-nguyen`) | D-18 |
| B1 | Session Cookie (`Set-Cookie`) | D-02 |
| B2 | `{identifier, password}` | D-03 |
| B3 | Sprint 1 chỉ đăng nhập, không đăng ký, không OTP | D-01 |
| B5 | Chỉ `/api/v1/...`; giữ `POST /api/v1/test/reset` | D-04, D-15 |
| C1 | `{success:true,data}` / `{success:false,error:{code,message}}` | D-05 |
| C3 | Body đặt lịch theo sơ đồ (tên + ghi chú); chi tiết slot còn chờ Nguyên | D-08 |
| C5 | BE: `MALE/FEMALE/OTHER`, `dob` (`common.md`) | BE |
| C7 | Không có capacity trong MVP; mỗi bác sĩ, ngày, giờ một lịch | D-07, D-17 |
| D1 | Hủy, đổi bác sĩ, xem lịch hẹn, thông báo là Sau MVP (còn mở: ngày Sprint) | D-09, D-10 |
| D2 | Không dùng Zod (còn mở: sửa dòng DoD của BE, N12) | D-11 |
| E2 | `common.md` đã có trên nhánh `dev-nguyen` | BE |
| E3 | `data-model.md` đã đầy đủ trên nhánh `dev-nguyen` | BE |
