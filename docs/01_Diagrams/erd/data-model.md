# MediCare data model

English · [Tiếng Việt](data-model.vi.md)

> [!IMPORTANT]
> **Draft.** Nguyên (BE) and Tuấn (lead) have not signed off; the schema may still change.

## TL;DR

- **14 tables:** 9 are coded in the MVP and 5 are designed for V2.
- **One login table:** `users`. Patients and doctors are profiles on top of it.
- **Booking path:** doctor → `schedules` (one per day) → `time_slots` (30 minutes) → `appointments`.
- **One live booking per slot.** The database enforces this rule.
- **New:** `sessions.revoked_at`, added at the leader's request.

Every column is listed in the [data dictionary](data-dictionary.md).

## Diagram

![MediCare ERD v2: 9 MVP tables and 5 V2 tables](medicare-erd-v2.svg)

Read each line label from the "one" side to the "many" side. For example, one patient books many appointments. Dashed grey tables are V2.

## Tables

### Identity and access

| Table | One row is | Remember |
| --- | --- | --- |
| `users` | one login account | `phone` is required and unique. `email` is optional and unique. Name, date of birth and gender live here for every role. |
| `sessions` | one logged-in device | See [Sessions](#sessions). |
| `otp_challenges` (V2) | one OTP code sent to a phone | Not built in the MVP. |

### People

| Table | One row is | Remember |
| --- | --- | --- |
| `patients` | one patient's profile | Exactly one per patient user. |
| `doctors` | one doctor's public profile | Has one specialty and one hospital. Every doctor has a `users` row. In the MVP, doctors cannot log in. |

### Catalog (seeded data)

| Table | One row is | Remember |
| --- | --- | --- |
| `specialties` | one medical specialty | The name is unique. |
| `hospitals` | one facility | The name is unique. |

### Booking

| Table | One row is | Remember |
| --- | --- | --- |
| `schedules` | one doctor's working day | One row per doctor per date. An `OFF` day has no slots. |
| `time_slots` | one 30-minute slot | Starts at minute 00 or 30. The date comes from the schedule. |
| `appointments` | one booking of one slot | `fee` and `hospital_id` are copied at booking time. |

### Clinical records (V2)

| Table | One row is | Remember |
| --- | --- | --- |
| `medical_records` | the result of one visit | At most one per appointment. |
| `lab_results` | one test result | Many per appointment. The value is text. |
| `prescriptions` | one prescription | The drugs are in `prescription_items`. |
| `prescription_items` | one drug line | The drug name is free text. |

## Sessions

| Column | Type | Meaning |
| --- | --- | --- |
| `id` | `CHAR(64)` | Random token. The client sends it in the `Authorization: Bearer` header, with a `user_id` header. Cookie: **TBD**. |
| `user_id` | `INT` | Owner of the session. Deleting the user deletes the session. |
| `expires_at` | `DATETIME` | When the login ends. |
| `revoked_at` **(new)** | `DATETIME NULL` | When the session was revoked. `NULL` means not revoked. |
| `created_at` | `DATETIME` | When the session was created. |

A session is valid only when `revoked_at IS NULL` and `expires_at` is in the future. One user can have several valid sessions, one per device.

These actions set `revoked_at`:

| Action | Sessions revoked |
| --- | --- |
| Logout | The current session |
| Password change | All of the user's sessions, including the current one |
| Admin action | To be decided |

### Session length

"Keep me signed in" is a required feature.

| Login | Length (proposed) |
| --- | --- |
| Normal | 7 days |
| "Keep me signed in" | 30 days |

The current code uses 15 minutes. NIST SP 800-63B-4 says a password-only login should last [30 days at most](https://pages.nist.gov/800-63-4/sp800-63b/aal/).

## Passwords

Passwords are hashed with `scrypt`, which is built into Node. Do not use plain SHA-256 for passwords, because it is [too fast to resist guessing](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html).

| Part | Value |
| --- | --- |
| Stored in `password_hash` | `saltHex:keyHex` |
| Salt | 16 random bytes per user, passed to `scrypt` as the hex text |
| Key length | 64 bytes |

## Medical records access (V2)

- The patient can read their own records.
- The doctor of that appointment can read the record.
- Records are kept permanently.

> [!IMPORTANT]
> Health data is sensitive personal data. Before real patients use the system, check "kept permanently" against Vietnam's Personal Data Protection Law (in force since 1 January 2026).

## Booking rules

### One live booking per slot

`appointments.active_slot_id` is a column that the database calculates. It holds `time_slot_id` while the status is `PENDING` or `CONFIRMED`, and `NULL` otherwise. It has a unique index, so a second live booking fails. The API returns `409 SLOT_TAKEN`.

```sql
active_slot_id INT UNSIGNED AS (
  CASE WHEN status IN ('PENDING','CONFIRMED') THEN time_slot_id END
) VIRTUAL,
UNIQUE KEY uq_active_slot (active_slot_id)
```

### Status and rescheduling

- Statuses: `PENDING`, `CONFIRMED`, `CANCELLED`, `COMPLETED`, `REJECTED`.
- The MVP creates bookings as `CONFIRMED`.
- To reschedule, cancel the old row and create a new one. `rescheduled_from_id` points to the old row.

### Cancelling

Only the patient can cancel, up to 30 minutes before the slot starts.

### Who changes the status

The doctor sets `COMPLETED` and `REJECTED`. Doctor login is in the backlog, so MVP bookings stay `CONFIRMED` or `CANCELLED`.

### Rules the service enforces

The database does not check these rules:

- Book only a `WORKING` schedule and an `ACTIVE` doctor.
- Do not book a past slot.
- A patient cannot hold two live appointments at the same start time. Use a transaction and a row lock.

A date with no schedule has no slots. The procedure `top_up(start_day, 92)` creates schedules and slots for today and the next 92 days. A daily database event calls it, and Node calls it at startup.

## Values not stored

Upcoming appointments, visited doctors, last visit, nearest free slot, years of experience, and a booking's doctor and date come from queries.

## Database conventions

- Engine: MariaDB 10.2+ or MySQL 8.0.16+.
- Primary keys are `INT UNSIGNED AUTO_INCREMENT`. `sessions.id` is the exception.
- Every foreign key uses `ON DELETE RESTRICT`, except `sessions.user_id` (`CASCADE`).
- Every endpoint must check that the record belongs to the user.

## Open design problems

| Problem | Effect | Possible fix |
| --- | --- | --- |
| `appointments.rescheduled_from_id` has no unique key. | One booking can be replaced twice. | Add a unique key, or check in the service. |
| MySQL older than 8.0.16 ignores `CHECK` constraints. | `chk_grid` does not apply, so slots can start at any minute. | Require MariaDB 10.2.1+ or MySQL 8.0.16+, or check in the service. |
