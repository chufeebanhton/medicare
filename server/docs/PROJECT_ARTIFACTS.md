# Project artifacts (router)

> **Trạng thái:** DRAFT | **Cập nhật:** 2026-12-13 | **Chủ sở hữu:** Tuấn

Mục lục và bộ định tuyến cho mọi tài liệu trong `docs/`. **Agent và thành viên đọc file này trước**, rồi chỉ mở file cần. Khi thêm, đổi tên hoặc chuyển file, sửa bảng này trong cùng PR (hoặc chạy `/context-update`).

> **Lưu ý về nhánh hiện tại:** Bản mục lục được phục hồi từ lịch sử Git. Các đường dẫn bên dưới nằm trong `docs/` nhưng chưa có trong worktree hiện tại, ngoại trừ file này, `05_Operations/naming-conventions.md`, `02_Architecture_and_Contracts/repository-contracts.md` và `02_Architecture_and_Contracts/api-contracts/common.md`. Hãy khôi phục và xác nhận tài liệu cần dùng trước khi coi chúng là nguồn sự thật. `../../DESIGN.md` vẫn nằm ngoài `docs/`.

## Cần gì thì mở file nào

| Cần biết | Mở file | Chủ sở hữu | Trạng thái | Cập nhật |
|---|---|---|---|---|
| Phạm vi Sprint 1: làm gì, để sau gì | `02_Architecture_and_Contracts/scope-map.md` | Nguyên | DRAFT | 2026-12-09 |
| Hợp đồng hành vi của repository account và access token | `02_Architecture_and_Contracts/repository-contracts.md` | Nguyên | DRAFT | 2026-12-13 |
| Contract API đang được triển khai: auth và health check | `02_Architecture_and_Contracts/api-contracts/common.md` | Nguyên | DRAFT | 2026-12-13 |
| Vì sao quyết định như vậy | `00_Decisions/decision-log.md` | Vỹ | DRAFT | 2026-12-09 |
| Việc cần chốt theo vai trò | `00_Decisions/open-decisions-by-role.md` | Vỹ | DRAFT | 2026-12-09 |
| Endpoint, request, response | `02_Architecture_and_Contracts/api-endpoints.md` | Nguyên | DRAFT | 2026-12-09 |
| Thiết kế đầy đủ của BE (kiến trúc, thiết kế API, mã lỗi chung) | `02_Architecture_and_Contracts/architecture.md`, `api-design-final.md` | Nguyên | DRAFT | 2026-12-09 |
| Mô hình dữ liệu, sơ đồ | `02_Architecture_and_Contracts/data-model.md`, `diagrams.md` | Nguyên | DRAFT | 2026-12-09 |
| Xung đột còn mở giữa các tài liệu | `02_Architecture_and_Contracts/open-conflicts.md` | Vỹ | DRAFT | 2026-12-09 |
| Quy tắc nghiệp vụ, kiểm tra dữ liệu | `01_Requirements/business-rules.md`, `validation-rules.md` | Khoa | DRAFT | 2026-12-09 |
| Selector, `data-testid`, trạng thái UI | `03_Frontend_Design/frontend-spec.md` | Ly | DRAFT | 2026-12-09 |
| Màu, font, thành phần (trực quan) | `../DESIGN.md` | Lộc | DRAFT | 2026-12-09 |
| Kế hoạch test, trường hợp test | `04_Testing/test-plan.md` | Vỹ | DRAFT | 2026-12-09 |
| Cách viết Markdown, dòng trạng thái | `05_Operations/markdown-style.md` | Vỹ | DRAFT | 2026-12-09 |
| Đặt tên file, hàm, endpoint, nhánh | `05_Operations/naming-conventions.md` | Tuấn | DRAFT | 2026-12-09 |
| Skills và cách dùng | `05_Operations/skills-proposal.md`, `../.agents/skills/` | Vỹ | DRAFT | 2026-12-09 |

## Quy tắc

- Hợp đồng, quyết định, quy tắc không nằm trong `client/` hay `server/`. Các file `*_guide.md` (khi có) chỉ mô tả cách tổ chức code.
- Không có file trong bảng: nói rõ là thiếu, không đoán và không đọc từ bộ nhớ.
- Dòng quá 14 ngày trong sprint, hoặc code đã đổi sau ngày cập nhật: coi là nghi ngờ lỗi thời, hỏi chủ sở hữu.
- File cũ đã bị thay: chuyển vào `archive/`, xóa khỏi bảng.
