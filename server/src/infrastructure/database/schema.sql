DROP SCHEMA IF EXISTS db_medicare;
CREATE SCHEMA db_medicare CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE db_medicare;

-- create users table
DROP TABLE IF EXISTS users;
CREATE TABLE users (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    phone VARCHAR(20) UNIQUE NOT NULL,
    email VARCHAR(100) NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM ('PATIENT', 'DOCTOR', 'ADMIN') NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    dob DATE NOT NULL,
    gender ENUM('MALE', 'FEMALE', 'OTHER') NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
SHOW CREATE TABLE users;

-- create sessions table
DROP TABLE IF EXISTS sessions;
CREATE TABLE sessions (
    id CHAR(64) NOT NULL PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    expires_at DATETIME NOT NULL,
    revoked_at DATETIME DEFAULT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_session_user_id FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);
SHOW CREATE TABLE sessions;

-- create patients table
DROP TABLE IF EXISTS patients;
CREATE TABLE patients (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_patient_user_id FOREIGN KEY (user_id) REFERENCES users (id),
    CONSTRAINT uq_patient_user_id UNIQUE KEY (user_id)
);
SHOW CREATE TABLE patients;

-- create specialties table
DROP TABLE IF EXISTS specialties;
CREATE TABLE specialties (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
SHOW CREATE TABLE specialties;

-- create hospitals table
DROP TABLE IF EXISTS hospitals;
CREATE TABLE hospitals (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) UNIQUE NOT NULL,
    address VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    description TEXT NULL,
    image_url VARCHAR(255) NULL,
    opening_hours VARCHAR(100) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
SHOW CREATE TABLE hospitals;

-- create doctors table
DROP TABLE IF EXISTS doctors;
CREATE TABLE doctors (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    specialty_id INT UNSIGNED NOT NULL,
    hospital_id INT UNSIGNED NOT NULL,
    degree VARCHAR(50) NOT NULL,
    practicing_since YEAR NOT NULL,
    bio TEXT NULL,
    avatar_url VARCHAR(255) NULL,
    consultation_fee INT UNSIGNED NOT NULL,
    status ENUM('ACTIVE', 'INACTIVE') NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_doctor_user_id FOREIGN KEY (user_id) REFERENCES users (id),
    CONSTRAINT uq_doctor_user_id UNIQUE KEY (user_id),
    CONSTRAINT fk_doctor_specialty_id FOREIGN KEY (specialty_id) REFERENCES specialties (id),
    CONSTRAINT fk_doctor_hospital_id FOREIGN KEY (hospital_id) REFERENCES hospitals (id)
);
SHOW CREATE TABLE doctors;

-- create schedules table
DROP TABLE IF EXISTS schedules;
CREATE TABLE schedules (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    doctor_id INT UNSIGNED NOT NULL,
    work_date DATE NOT NULL,
    status ENUM('WORKING', 'OFF') NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uq_doctor_date UNIQUE KEY (doctor_id, work_date),
    CONSTRAINT fk_schedule_doctor FOREIGN KEY (doctor_id) REFERENCES doctors (id)
);
SHOW CREATE TABLE schedules;

-- create time_slots table
DROP TABLE IF EXISTS time_slots;
CREATE TABLE time_slots (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    schedule_id INT UNSIGNED NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME AS (ADDTIME(start_time, '00:30:00')) VIRTUAL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_schedule_start (schedule_id, start_time),
    CONSTRAINT fk_time_slot_schedule FOREIGN KEY (schedule_id) REFERENCES schedules (id),
    CONSTRAINT chk_grid CHECK (SECOND(start_time) = 0 AND MINUTE(start_time) IN (0, 30))
);
SHOW CREATE TABLE time_slots;

-- create appointments table
DROP TABLE IF EXISTS appointments;
CREATE TABLE appointments (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    rescheduled_from_id INT UNSIGNED NULL,
    patient_id INT UNSIGNED NOT NULL,
    hospital_id INT UNSIGNED NOT NULL,
    time_slot_id INT UNSIGNED NOT NULL,
    visit_type ENUM('IN_PERSON') NOT NULL,
    reason VARCHAR(255) NOT NULL,
    note TEXT NULL,
    fee INT UNSIGNED NOT NULL,
    status ENUM('PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED', 'REJECTED') NOT NULL,
    cancelled_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    active_slot_id INT UNSIGNED AS (
        CASE WHEN status IN ('PENDING', 'CONFIRMED') THEN time_slot_id END
    ) VIRTUAL,
    UNIQUE KEY uq_active_slot (active_slot_id),
    CONSTRAINT fk_rescheduled_from_id FOREIGN KEY (rescheduled_from_id) REFERENCES appointments (id),
    CONSTRAINT fk_appointment_patient FOREIGN KEY (patient_id) REFERENCES patients (id),
    CONSTRAINT fk_appointment_hospital FOREIGN KEY (hospital_id) REFERENCES hospitals (id),
    CONSTRAINT fk_appointment_time_slot FOREIGN KEY (time_slot_id) REFERENCES time_slots (id)
);
SHOW CREATE TABLE appointments;

-- create medical_records table
DROP TABLE IF EXISTS medical_records;
CREATE TABLE medical_records (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    appointment_id INT UNSIGNED NOT NULL UNIQUE KEY,
    diagnosis TEXT NOT NULL,
    treatment TEXT NOT NULL,
    advice TEXT NOT NULL,
    follow_up_date DATE NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_medical_records_appointment_id FOREIGN KEY (appointment_id) REFERENCES appointments (id)
);
SHOW CREATE TABLE medical_records;

-- create lab_results table
DROP TABLE IF EXISTS lab_results;
CREATE TABLE lab_results (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    appointment_id INT UNSIGNED NOT NULL,
    test_date DATE NOT NULL,
    test_name VARCHAR(150) NOT NULL,
    result_value VARCHAR(100) NOT NULL,
    unit VARCHAR(20) NULL,
    reference_range VARCHAR(100) NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_lab_results_appointment_id FOREIGN KEY (appointment_id) REFERENCES appointments (id)
);
SHOW CREATE TABLE lab_results;

-- create prescriptions table
DROP TABLE IF EXISTS prescriptions;
CREATE TABLE prescriptions (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    appointment_id INT UNSIGNED NOT NULL,
    issued_at DATETIME NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_prescriptions_appointment_id FOREIGN KEY (appointment_id) REFERENCES appointments (id)
);
SHOW CREATE TABLE prescriptions;

-- create prescription_items table
DROP TABLE IF EXISTS prescription_items;
CREATE TABLE prescription_items (
    id int UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    prescription_id INT UNSIGNED NOT NULL,
    drug_name VARCHAR(150) NOT NULL,
    dosage VARCHAR(100) NOT NULL,
    quantity INT UNSIGNED NOT NULL,
    usage_instructions VARCHAR(255) NOT NULL,
    CONSTRAINT fk_prescription_item_prescription FOREIGN KEY (prescription_id) REFERENCES prescriptions (id)
);
SHOW CREATE TABLE prescription_items;

-- create otp_challenges table
DROP TABLE IF EXISTS otp_challenges;
CREATE TABLE otp_challenges (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    phone VARCHAR(20) NOT NULL,
    otp_code CHAR(6) NOT NULL,
    expires_at DATETIME NOT NULL,
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    verification_token CHAR(64) NULL,
    is_token_used BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
SHOW CREATE TABLE otp_challenges;


















