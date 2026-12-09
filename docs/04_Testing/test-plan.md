# Kế hoạch kiểm thử Sprint 1

> **Trạng thái:** DRAFT | **Cập nhật:** 2026-12-09 | **Chủ sở hữu:** Vỹ

Đặt tên: xem `docs/05_Operations/naming-conventions.md`.

QA (Vỹ) phụ trách tài liệu này. Bản cũ `Medicare_QA_Test_Plan_Cases_v1.0` còn gần đúng về cấu trúc nhưng viết theo hợp đồng cũ (`Result { ok }`, `validatePatientInput`, `slot`, `note`). Cần viết lại sau khi nhóm chốt hợp đồng tối nay (xem [open-conflicts.md](../02_Architecture_and_Contracts/open-conflicts.md), mã C1 đến C3, E4).
Nguồn nội dung dưới đây: Google Sheet "Medicare All in One", tab BE & QA ROLES (mục 5).

## Công cụ và cổng chất lượng

- Vitest cho `client/tests/` và `server/tests/`. Playwright (Chromium) cho E2E.
- Mỗi PR trước khi merge: `npm run typecheck`, `npm test`, `npm run build` đạt ở cả `client/` và `server/`; E2E đạt và không có lỗi `console.error`. Xem [MEDICARE_SETUP_GUIDE.md](../../MEDICARE_SETUP_GUIDE.md) cho lệnh cụ thể.
- Ghi chú từ SHEET: typecheck gồm cả `tests/` (cần `tsconfig.test.json`, chưa có trong repo); `.github/workflows/ci.yml` cần khởi động cả server khi chạy E2E.

## Bộ test API tối thiểu (Vitest, `server/`)

Mỗi nhóm kiểm thử trường hợp thành công, dữ liệu không hợp lệ, chưa xác thực và vi phạm nghiệp vụ.

| Nhóm | Nội dung | Phạm vi Sprint 1 |
| --- | --- | --- |
| Auth | Tạo OTP, xác minh OTP, đăng ký, đăng nhập, lấy thông tin hiện tại, đăng xuất | Chờ PO duyệt (B3); đăng nhập và `me` có |
| Doctor | Danh sách, chi tiết, tìm kiếm, lọc | Có |
| Schedule | Lịch và khung giờ trống | Có |
| Appointment | Tạo lịch. Rủi ro cao: đặt trùng một khung giờ thì một lần thành công, một lần bị từ chối; sai mật khẩu trả 401 | Chỉ phần tạo |
| Appointment (hủy, xem, đổi bác sĩ), Notification | | Ngoài Sprint 1 (D1) |

File test theo quy ước `<tên>.service.test.ts` (ví dụ `auth.service.test.ts`, `appointment.service.test.ts`).

## E2E (Playwright)

- Playwright khởi động cả server (3000) và client (5173) qua `webServer`.
- Client đọc `VITE_API_BASE_URL` (mặc định `http://localhost:3000`) (đề xuất).
- Gọi `POST /api/test/reset` trước mỗi test để cô lập dữ liệu (BE cần xác nhận).
- Dùng đúng `id` / `data-testid` trong [frontend-spec.md](../03_Frontend_Design/frontend-spec.md).

| Mã | Kịch bản | Kết quả mong đợi |
| --- | --- | --- |
| E2E-01 | Luồng chính: danh sách bác sĩ, chọn bác sĩ, thấy khung giờ đã đặt bị `disabled`, chọn khung giờ trống, điền thông tin, xác nhận | `confirmation-panel` hiện, mã `APT-...`, không lỗi console |
| E2E-02 | Như E2E-01 nhưng có đăng nhập | Đăng nhập xong sang Bước 2 và đặt lịch hoàn tất |
| E2E-03 | Bỏ trống họ tên rồi gửi | `error-banner` hiện; không có `confirmation-panel` |
| E2E-04 | Ghi chú chứa `<img src=x onerror=alert(1)>` | Không bật alert; `confirmation-note-text` hiển thị đúng chuỗi dạng văn bản |

Chi tiết bước và giá trị dữ liệu của từng kịch bản chờ hợp đồng cuối cùng (trường đăng nhập, payload đặt lịch).

## Truy vết MVP, endpoint, test

| MVP | Endpoint | Test |
| --- | --- | --- |
| MVP-01 Đăng nhập | `/api/v1/auth/*` | Auth, E2E-02 |
| MVP-02 Danh sách bác sĩ | `/api/v1/doctors`, `/specialties`, `/hospitals` | Doctor |
| MVP-03 Đặt lịch | `/api/v1/doctors/{id}/schedules`, `/slots/*`, `/appointments` | Schedule, Appointment, E2E-01, E2E-03, E2E-04 |

## Tiêu chí nghiệm thu (QA)

- Toàn bộ test Vitest đạt qua `npm test` ở cả hai package; E2E-01, E2E-03, E2E-04 đạt (và E2E-02 nếu đăng nhập có trong Sprint 1).
- Không có file build (`dist/`, `tsconfig.tsbuildinfo`) trong commit.
- Chỉ báo Done khi CI và E2E đều đạt; xác nhận Bug/Fix trước khi đóng Issue.

## Việc cần làm

- [ ] Cập nhật test theo mã lỗi và trạng thái cuối cùng (`SLOT_TAKEN`, `PENDING` sang `CONFIRMED`).
- [ ] Thêm `tsconfig.test.json` và cập nhật `ci.yml` nếu BE xác nhận.
- [ ] Chuyển bản v1.0 sang `docs/archive/` sau khi bản này được duyệt.
