# Medicare decision log

> **Trạng thái:** DRAFT | **Cập nhật:** 2026-12-09 | **Chủ sở hữu:** Vỹ (chờ Tuấn và Nguyên xác nhận)

Decided by V (QA) on 2026-12-09; BE owns the API. **Needs Tuấn (PO) and Nguyên (BE) confirmation before it is final.**

| ID | Decision | Source of truth after this decision |
|---|---|---|
| D-01 | Sprint 1 auth = login only. No registration, no OTP | V's v0.4 |
| D-02 | Session via cookie (`Set-Cookie`), not Bearer token | BE handoff |
| D-03 | Login body is `{identifier, password}` (email or phone, case-insensitive email) | V's v0.4 |
| D-04 | URLs are versioned `/api/v1/...` and follow the BE handoff naming | BE handoff |
| D-05 | Response envelope is `{success:true,data}` / `{success:false,error:{code,message}}` | BE handoff |
| D-06 | Error codes and HTTP statuses follow V's set, wrapped in the BE envelope | V's v0.4 (codes), BE (envelope) |
| D-07 | Data model = the agreed ERD (patients, doctors, time_slots, appointments). No Schedule table, no capacity | Diagrams `medicare-erd`, `medicare-class-diagram` (changeable later) |
| D-08 | Create-appointment body follows the diagrams (patient name + note), not BE's DOB/gender/reason body | Diagrams |
| D-09 | Cancel, reschedule-doctor, view-my-appointments are not Sprint 1 (MVP-04) | V |
| D-10 | Only modules needed for the MVP: Auth (login), Doctor, Time slots, Appointment (create). No Notification | V |
| D-11 | No Zod. Team hand-writes validation and transformation to learn | V |
| D-12 | Phone/email/password rules in the QA notes are suggestions; MVP uses simple, non-hard rules. Full rules wait until after the MVP | V |
| D-13 | Reference the two diagrams from the docs | V |
| D-14 | Server entry file is `server/src/main.ts` | V |
| D-15 | Keep `POST /api/v1/test/reset` (QA-owned, test environment only), versioned like the rest | V |
| D-16 | Appointment id is a string like `APT-xxx` | V |
| D-17 | `Schedule` là Sau MVP (đề xuất, **chờ Nguyên**). Trạng thái bác sĩ, nếu cần, là một cột `status` trên `Doctor`. Time slot giữ `doctor_id`, `date`, `start_time` để thêm Schedule sau này dễ. Nếu sau MVP thêm `capacity`, quy tắc 409 `SLOT_TAKEN` đổi thành đếm theo sức chứa và các test "lần đặt thứ hai trả 409" phải viết lại | Vỹ, 09/12 (chưa xác nhận) |
| D-18 | `node:http` không framework đã được nhóm đồng ý. Đóng T4 | Nhóm, 09/12 |
| D-19 | Id dạng chuỗi có tiền tố: `DOC-xxx` (bác sĩ), `PAT-xxx` (bệnh nhân), `APT-xxx` (lịch hẹn). Đề xuất của Vỹ, **chờ Nguyên** (N17) | Vỹ, 09/12 (chưa xác nhận) |
| D-20 | Tên class CSS: kebab-case. BEM (`__`, `--`) được phép nhưng không bắt buộc; một component chỉ dùng một kiểu. Đổi lại quyết định "không BEM" cùng ngày | Vỹ, 09/12 (chưa xác nhận Tuấn, Ly, Lộc) |

## Consequences to update (nobody has done these yet)
- BE handoff `api-design-final.md` / `data-model.md` still describe OTP, registration, Schedule/capacity, notifications, cancel, reschedule. Nguyên must mark them out of Sprint 1 or remove them.
- BE `ErrorCode` enum says "do not delete or merge" codes. D-06 adds codes (SLOT_TAKEN, DOCTOR_NOT_FOUND, VALIDATION_FAILED...). Nguyên must sign off.
- Sheet `BE & QA ROLES`, BE DoD row: still says "add zod" and "Bearer token". Update to D-11 and D-02.
- v0.4 guidelines and Contracts v2.0: replace Bearer, `/api/...`, envelope, Zod. Better: shrink v0.4 into QA-only v0.5 and link the BE docs.
- PRD v1.0 and QA test plan v1.0 still hard-code the 10-digit VN regex and carrier-prefix check (UT-03). Soften per D-12.
- Google Doc "PA (Tuấn)" section on BE handoff is stale (says no HTTP server, function-based API). Mark as superseded by Nguyên's `.md` files.
- UI selector spec: `patient-phone-input` is "required, 10 VN digits", but the diagrams' appointment has no phone. Decide: drop it, or keep it optional.

## Open follow-ups
1. **Slot identifier.** The ERD books by `time_slot_id`. v0.4 books by `slotTime` ("09:00"). Pick one. Suggested: `{doctorId, timeSlotId, date, patientName, note?}`. [Needs Nguyên]
2. **Slots endpoint.** BE proposed `/schedules/{id}/available-slots`, which needs the dropped Schedule table. Suggested: `GET /api/v1/doctors/{doctorId}/time-slots?date=YYYY-MM-DD` returning each slot with `available` or `booked`. [Needs Nguyên]
3. **Error details.** BE envelope has no `details[]`. Keep an optional `error.details` for 422 field errors? [Needs Nguyên/Ly]
4. **Cookie config** is still PENDING in BE docs. Client (5173) and server (3000) are different origins, so the server needs CORS with credentials (specific origin, not `*`) and the client must send `credentials: 'include'`. Cookie name, `HttpOnly`, `SameSite`, expiry to be decided. [Needs Nguyên]
5. **Login URL.** `POST /api/v1/auth/sessions` with `{identifier, password}`; logout `DELETE /api/v1/auth/sessions/current`; me `GET /api/v1/auth/me`. Confirm.
6. **Double-booking rule** without capacity: one appointment per doctor + date + time slot, a second returns 409 `SLOT_TAKEN`. Confirm.
