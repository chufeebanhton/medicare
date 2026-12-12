# Quy ước đặt tên

> **Trạng thái:** DRAFT | **Cập nhật:** 2026-12-09 | **Chủ sở hữu:** Tuấn

Một nơi duy nhất cho mọi quy ước đặt tên. **Cần đặt tên gì thì đọc file này trước.** Phần 1 do Tuấn quyết định (từ `client/client_guide.md`, mục 5). Phần 2 là bổ sung của Vỹ, ghi lại những gì BE và ERD đang dùng, **chờ Tuấn và Nguyên xác nhận**.

## 1. Mã nguồn TypeScript (Tuấn quyết định)

| Thành phần | Quy ước | Ví dụ |
|---|---|---|
| Tên file | camelCase | `patientService.ts` |
| Biến | camelCase | `patientList` |
| Hàm | camelCase | `getPatients()` |
| Interface | PascalCase | `PatientResponse` |
| Type | PascalCase | `AppointmentStatus` |
| Class | PascalCase | `ApiClient` |
| Hằng số toàn cục | UPPER_SNAKE_CASE | `API_BASE_URL` |
| CSS class | kebab-case | `patient-card` |

Quy tắc kèm theo:

- Không dùng tiền tố `I` cho interface.
- Tên file có vai trò trong tên: `patientService.ts`, `patientRepository.ts`. File test thêm `.test`: `patientService.test.ts`.
- Server dùng cùng quy ước cho đến khi `server/server_guide.md` nói khác. **[Cần chốt]** Tuấn và Nguyên xác nhận.
- CSS: kebab-case (`patient-card`). Cho phép BEM (`__`, `--`) nhưng không bắt buộc; trong một component chỉ dùng một kiểu (V đổi lại 09/12). Xem `client/css_architechture.md`.

## 2. Bổ sung (chờ xác nhận)

| Đối tượng | Quy ước | Ví dụ | Nguồn |
|---|---|---|---|
| URL endpoint | kebab-case, danh từ số nhiều, có `/api/v1` | `/api/v1/time-slots` | BE (`api-design-final.md`) |
| Trường JSON | camelCase | `doctorId`, `patientName` | BE |
| Mã lỗi | UPPER_SNAKE_CASE | `SLOT_TAKEN` | BE (`common.md`) |
| Cột và bảng CSDL (ERD, Sprint 2) | snake_case | `time_slot_id` | ERD |
| `id` và `data-testid` | kebab-case, đúng như spec UI; phần động đặt trong `{}` | `patient-name-input`, `doctor-card-{id}` | `docs/03_Frontend_Design/frontend-spec.md`, không đổi tên vì Playwright dùng |
| Id lịch hẹn | `APT-` cộng số | `APT-001` | D-16 |
| Id bác sĩ, bệnh nhân | `DOC-` / `PAT-` cộng số | `DOC-001`, `PAT-001` | D-19, đề xuất, chờ Nguyên (N17) |
| Tên nhánh | `dev-<tên>` (nhánh cá nhân) hoặc `<loại>/<mô-tả-kebab>` | `dev-vy`, `docs/naming-conventions` | `MEDICARE_TEAM_GIT_WORKFLOW-2.md` chỉ nêu `dev-<tên>`; dạng `<loại>/<mô-tả>` chỉ có trong `AGENTS.md` |
| Commit | `<type>: <description>` (không có scope). Type: `feat`, `fix`, `docs`, `test`, `chore`, `refactor` | `docs: add naming conventions`, `feat: add login form` | Quyết định của V, 09/12 |
| File tài liệu `.md` | kebab-case, chữ thường | `decision-log.md` | `docs/05_Operations/markdown-style.md` trỏ về file này. Ngoại lệ hiện có: `PROJECT_ARTIFACTS.md`, `medicare_doc_format_rules.md` |
| Thư mục trong `docs/` | `NN_Tên_Viết_Hoa_Đầu` | `02_Architecture_and_Contracts` | cấu trúc `docs/` hiện tại (`archive/` sẽ viết thường) |
| Id quyết định, câu hỏi | `D-xx`, `T1`, `N1`, `L1` | `D-17` | `docs/00_Decisions/` |

## 3. Cách dùng

- Mã nguồn, file test, CSS: theo phần 1.
- Endpoint, trường JSON, mã lỗi: theo hợp đồng ở `docs/02_Architecture_and_Contracts/`. Không tự đặt tên mới.
- Nếu hai nơi mâu thuẫn, phần 1 thắng. Báo cho chủ sở hữu, không đoán.
- Đổi quy ước: sửa file này trong cùng PR, ghi một dòng vào `docs/00_Decisions/decision-log.md`.
