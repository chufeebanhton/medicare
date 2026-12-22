# MediCare data dictionary

English · [Tiếng Việt](data-dictionary.vi.md)

> [!IMPORTANT]
> **Draft.** Nguyên (BE) and Tuấn (lead) have not signed off; the schema may still change. **TBD** means the design context does not answer it yet.

Every column of the 14 tables. For the overview, see [data-model.md](data-model.md).

## Contents

- [users](#users)
- [sessions](#sessions)
- [patients](#patients)
- [doctors](#doctors)
- [specialties](#specialties)
- [hospitals](#hospitals)
- [schedules](#schedules)
- [time_slots](#time_slots)
- [appointments](#appointments)
- [medical_records](#medical_records-v2)
- [lab_results](#lab_results-v2)
- [prescriptions](#prescriptions-v2)
- [prescription_items](#prescription_items-v2)
- [otp_challenges](#otp_challenges-v2)

## users

One login account, for every role.

| Column | Type | Key | Null | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | PK | No | Primary key, set by the database. |
| `phone` | `VARCHAR(20)` | UQ | No | Phone number. Required and unique. |
| `email` | `VARCHAR(100)` | UQ | Yes | Email. Optional, unique when given. |
| `password_hash` | `VARCHAR(255)` | | No | Hashed password. MVP doctors get `DISABLED`, so they cannot log in. Hashing: see [Passwords](data-model.md#passwords). |
| `role` | `ENUM(PATIENT, DOCTOR, ADMIN)` | | No | Account type. No admin screen is planned. |
| `full_name` | `VARCHAR(100)` | | No | Full name. |
| `dob` | `DATE` | | No | Date of birth. |
| `gender` | `ENUM(MALE, FEMALE, OTHER)` | | No | Gender. The frontend translates the labels. |
| `created_at` | `DATETIME` | | No | When the row was created. |
| `updated_at` | `DATETIME` | | No | When the row last changed. |

## sessions

One logged-in device.

| Column | Type | Key | Null | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `CHAR(64)` | PK | No | Random token. The client sends it in the `Authorization: Bearer` header, with a `user_id` header. Cookie: **TBD**. |
| `user_id` | `INT UNSIGNED` | FK → users | No | Owner. Deleting the user deletes the session. |
| `expires_at` | `DATETIME` | | No | When the login ends. Proposed: 7 days, or 30 days with "Keep me signed in". |
| `revoked_at` | `DATETIME` | | Yes | Set on logout and password change. `NULL` means not revoked. Admin action: **TBD**. |
| `created_at` | `DATETIME` | | No | When the row was created. |

- A session is valid only when `revoked_at IS NULL` and `expires_at` is in the future.

## patients

One patient profile. Name, date of birth and gender are in `users`.

| Column | Type | Key | Null | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | PK | No | Primary key, set by the database. |
| `user_id` | `INT UNSIGNED` | FK, UQ → users | No | The patient's account. One profile per account. |
| `created_at` | `DATETIME` | | No | When the row was created. |
| `updated_at` | `DATETIME` | | No | When the row last changed. |

## doctors

One doctor's public profile. Name, date of birth and gender are in `users`.

| Column | Type | Key | Null | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | PK | No | Primary key, set by the database. |
| `user_id` | `INT UNSIGNED` | FK, UQ → users | No | The doctor's account. Every doctor has one. |
| `specialty_id` | `INT UNSIGNED` | FK → specialties | No | The doctor's one specialty. |
| `hospital_id` | `INT UNSIGNED` | FK → hospitals | No | The doctor's one facility. Shown read-only at booking. |
| `degree` | `VARCHAR(50)` | | No | Degree or title. |
| `practicing_since` | `YEAR` | | No | First year of practice. Years of experience are calculated from it. |
| `bio` | `TEXT` | | Yes | Short biography. |
| `avatar_url` | `VARCHAR(255)` | | Yes | Link to the photo. |
| `consultation_fee` | `INT UNSIGNED` | | No | Current fee in VND. |
| `status` | `ENUM(ACTIVE, INACTIVE)` | | No | Only `ACTIVE` doctors can be booked. The doctor changes it, once doctor login is built (backlog). |
| `created_at` | `DATETIME` | | No | When the row was created. |
| `updated_at` | `DATETIME` | | No | When the row last changed. |

## specialties

One medical specialty. Seeded.

| Column | Type | Key | Null | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | PK | No | Primary key, set by the database. |
| `name` | `VARCHAR(100)` | UQ | No | Name. Unique. |
| `description` | `TEXT` | | Yes | Description. |
| `created_at` | `DATETIME` | | No | When the row was created. |

## hospitals

One facility. Seeded. Feeds the hospital page.

| Column | Type | Key | Null | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | PK | No | Primary key, set by the database. |
| `name` | `VARCHAR(150)` | UQ | No | Name. Unique. |
| `address` | `VARCHAR(255)` | | No | Street address. |
| `phone` | `VARCHAR(20)` | | No | Contact phone. |
| `description` | `TEXT` | | Yes | Description. |
| `image_url` | `VARCHAR(255)` | | Yes | Link to the photo. |
| `opening_hours` | `VARCHAR(100)` | | Yes | Opening hours as text. It does not control which slots exist. |
| `created_at` | `DATETIME` | | No | When the row was created. |

## schedules

One doctor on one date.

| Column | Type | Key | Null | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | PK | No | Primary key, set by the database. |
| `doctor_id` | `INT UNSIGNED` | FK → doctors | No | The doctor. |
| `work_date` | `DATE` | | No | The date. |
| `status` | `ENUM(WORKING, OFF)` | | No | An `OFF` day has no slots. |
| `created_at` | `DATETIME` | | No | When the row was created. |

- `uq_doctor_date (doctor_id, work_date)`: one row per doctor per date.

## time_slots

One 30-minute slot.

| Column | Type | Key | Null | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | PK | No | Primary key, set by the database. |
| `schedule_id` | `INT UNSIGNED` | FK → schedules | No | The working day. The slot takes its date from it. |
| `start_time` | `TIME` | | No | Start. Minute 00 or 30 only. |
| `end_time` | `TIME (virtual)` | | No | Calculated: start + 30 minutes. Never written. |
| `created_at` | `DATETIME` | | No | When the row was created. |

- `uq_schedule_start (schedule_id, start_time)`: no duplicate slot.
- `chk_grid`: start minute is 00 or 30, seconds are 0.

## appointments

One booking by one patient for one slot.

| Column | Type | Key | Null | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | PK | No | Primary key, set by the database. |
| `rescheduled_from_id` | `INT UNSIGNED` | FK → appointments | Yes | The cancelled booking that this one replaces. |
| `patient_id` | `INT UNSIGNED` | FK → patients | No | Who booked. Booking is for the account holder only. |
| `hospital_id` | `INT UNSIGNED` | FK → hospitals | No | Facility copied at booking time. |
| `time_slot_id` | `INT UNSIGNED` | FK → time_slots | No | The booked slot. Doctor and date come from it. |
| `visit_type` | `ENUM(IN_PERSON)` | | No | Type of visit. |
| `reason` | `VARCHAR(255)` | | No | Reason for the visit. Required. |
| `note` | `TEXT` | | Yes | Optional note. |
| `fee` | `INT UNSIGNED` | | No | Fee in VND copied at booking time. Not a payment record. |
| `status` | `ENUM(PENDING, CONFIRMED, CANCELLED, COMPLETED, REJECTED)` | | No | MVP creates `CONFIRMED`. The doctor sets `COMPLETED` and `REJECTED`, once doctor login is built (backlog). |
| `cancelled_at` | `DATETIME` | | Yes | When it was cancelled. Only the patient can cancel, up to 30 minutes before the slot starts. |
| `created_at` | `DATETIME` | | No | When the row was created. |
| `updated_at` | `DATETIME` | | No | When the row last changed. |
| `active_slot_id` | `INT UNSIGNED (virtual)` | UQ | Yes | `time_slot_id` while `PENDING` or `CONFIRMED`, else `NULL`. Never written. |

- One live booking per slot. A second one fails, and the API returns `409 SLOT_TAKEN`.

## medical_records (V2)

The doctor's result for one visit.

| Column | Type | Key | Null | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | PK | No | Primary key, set by the database. |
| `appointment_id` | `INT UNSIGNED` | FK, UQ → appointments | No | The visit. At most one record per visit. |
| `diagnosis` | `TEXT` | | No | Diagnosis. |
| `treatment` | `TEXT` | | No | Treatment. |
| `advice` | `TEXT` | | No | Advice to the patient. |
| `follow_up_date` | `DATE` | | Yes | Follow-up date. |
| `created_at` | `DATETIME` | | No | When the row was created. |

## lab_results (V2)

One test result from one visit.

| Column | Type | Key | Null | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | PK | No | Primary key, set by the database. |
| `appointment_id` | `INT UNSIGNED` | FK → appointments | No | The visit. |
| `test_date` | `DATE` | | No | Date of the test. |
| `test_name` | `VARCHAR(150)` | | No | Name of the test. |
| `result_value` | `VARCHAR(100)` | | No | Result as text, for example "Âm tính". |
| `unit` | `VARCHAR(20)` | | Yes | Unit of the result. |
| `reference_range` | `VARCHAR(100)` | | Yes | Normal range. |
| `created_at` | `DATETIME` | | No | When the row was created. |

## prescriptions (V2)

One prescription issued at a visit.

| Column | Type | Key | Null | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | PK | No | Primary key, set by the database. |
| `appointment_id` | `INT UNSIGNED` | FK → appointments | No | The visit. |
| `issued_at` | `DATETIME` | | No | When it was issued. |
| `created_at` | `DATETIME` | | No | When the row was created. |

## prescription_items (V2)

One drug line on a prescription.

| Column | Type | Key | Null | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | PK | No | Primary key, set by the database. |
| `prescription_id` | `INT UNSIGNED` | FK → prescriptions | No | The prescription. |
| `drug_name` | `VARCHAR(150)` | | No | Drug name as free text. |
| `dosage` | `VARCHAR(100)` | | No | Dose. |
| `quantity` | `INT UNSIGNED` | | No | Amount given. |
| `usage_instructions` | `VARCHAR(255)` | | No | How to take it. |

## otp_challenges (V2)

One OTP code sent to a phone. Has no foreign key. The flow is **TBD**.

| Column | Type | Key | Null | Meaning |
| --- | --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | PK | No | Primary key, set by the database. |
| `phone` | `VARCHAR(20)` | | No | Phone that receives the code. |
| `otp_code` | `CHAR(6)` | | No | The 6-character code. |
| `expires_at` | `DATETIME` | | No | When the code expires. |
| `is_verified` | `BOOLEAN` | | No | Whether the code was verified. |
| `verification_token` | `CHAR(64)` | | Yes | Token tied to a verification. Exact use: **TBD**. |
| `is_token_used` | `BOOLEAN` | | No | Whether the token was used. |
| `created_at` | `DATETIME` | | No | When the row was created. |

## Open questions

| Topic | Question |
| --- | --- |
| Admin action | Which action revokes sessions? |
| Passwords | Confirm a slow password hash instead of plain SHA-256. |
| Sessions | Confirm 7 days, and 30 days with “Keep me signed in”. |
| Cookie | Should the token move to a cookie? The current code uses request headers. |
| OTP (V2) | How do the verification token fields work? |
