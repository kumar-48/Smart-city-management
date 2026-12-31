-- ============================================================================
-- Smart City Management System - MySQL 8.0 Database Schema
-- Database: smart_city_db
-- ============================================================================

CREATE DATABASE IF NOT EXISTS smart_city_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE smart_city_db;

-- 1. USERS
CREATE TABLE IF NOT EXISTS users (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name       VARCHAR(120) NOT NULL,
    email           VARCHAR(160) NOT NULL,
    password_hash   VARCHAR(255) NOT NULL,
    phone           VARCHAR(20),
    address         VARCHAR(255),
    role            ENUM('ADMIN', 'CITIZEN', 'DEPARTMENT_OFFICER') NOT NULL DEFAULT 'CITIZEN',
    active          BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at      DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT uk_users_email UNIQUE (email),
    INDEX idx_users_role (role),
    INDEX idx_users_active (active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. DEPARTMENTS
CREATE TABLE IF NOT EXISTS departments (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(120) NOT NULL,
    code            VARCHAR(20) NOT NULL,
    description     VARCHAR(500),
    contact_email   VARCHAR(160),
    contact_phone   VARCHAR(20),
    active          BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at      DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT uk_departments_name UNIQUE (name),
    CONSTRAINT uk_departments_code UNIQUE (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. OFFICERS
CREATE TABLE IF NOT EXISTS officers (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT NOT NULL,
    department_id   BIGINT NOT NULL,
    employee_code   VARCHAR(40) NOT NULL,
    designation     VARCHAR(120) NOT NULL,
    active          BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at      DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT uk_officers_user UNIQUE (user_id),
    CONSTRAINT uk_officers_employee_code UNIQUE (employee_code),
    CONSTRAINT fk_officers_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_officers_department FOREIGN KEY (department_id) REFERENCES departments (id) ON DELETE RESTRICT,
    INDEX idx_officers_department (department_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. COMPLAINTS
CREATE TABLE IF NOT EXISTS complaints (
    id                   BIGINT AUTO_INCREMENT PRIMARY KEY,
    tracking_id          VARCHAR(40) NOT NULL,
    title                VARCHAR(180) NOT NULL,
    description          TEXT NOT NULL,
    category             ENUM(
                             'WATER_SUPPLY',
                             'ELECTRICITY',
                             'ROAD_DAMAGE',
                             'GARBAGE_COLLECTION',
                             'DRAINAGE',
                             'STREET_LIGHTS',
                             'PUBLIC_SAFETY'
                         ) NOT NULL,
    priority             ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL') NOT NULL DEFAULT 'MEDIUM',
    status               ENUM('SUBMITTED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'REJECTED') NOT NULL DEFAULT 'SUBMITTED',
    location             VARCHAR(255) NOT NULL,
    image_url            VARCHAR(500),
    resolution_comment   TEXT,
    citizen_id           BIGINT NOT NULL,
    department_id        BIGINT,
    assigned_officer_id  BIGINT,
    resolved_at          DATETIME(6),
    created_at           DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at           DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT uk_complaints_tracking_id UNIQUE (tracking_id),
    CONSTRAINT fk_complaints_citizen FOREIGN KEY (citizen_id) REFERENCES users (id) ON DELETE RESTRICT,
    CONSTRAINT fk_complaints_department FOREIGN KEY (department_id) REFERENCES departments (id) ON DELETE SET NULL,
    CONSTRAINT fk_complaints_officer FOREIGN KEY (assigned_officer_id) REFERENCES officers (id) ON DELETE SET NULL,
    INDEX idx_complaints_status (status),
    INDEX idx_complaints_category (category),
    INDEX idx_complaints_citizen (citizen_id),
    INDEX idx_complaints_department (department_id),
    INDEX idx_complaints_officer (assigned_officer_id),
    INDEX idx_complaints_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. COMPLAINT HISTORY (audit log)
CREATE TABLE IF NOT EXISTS complaint_history (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    complaint_id        BIGINT NOT NULL,
    previous_status     ENUM('SUBMITTED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'REJECTED'),
    new_status          ENUM('SUBMITTED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'REJECTED') NOT NULL,
    comment             TEXT,
    changed_by_user_id  BIGINT,
    created_at          DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_history_complaint FOREIGN KEY (complaint_id) REFERENCES complaints (id) ON DELETE CASCADE,
    CONSTRAINT fk_history_user FOREIGN KEY (changed_by_user_id) REFERENCES users (id) ON DELETE SET NULL,
    INDEX idx_history_complaint (complaint_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. SERVICE REQUESTS
CREATE TABLE IF NOT EXISTS service_requests (
    id                   BIGINT AUTO_INCREMENT PRIMARY KEY,
    request_number       VARCHAR(40) NOT NULL,
    service_type         ENUM(
                             'WATER_CONNECTION',
                             'ELECTRICITY_CONNECTION',
                             'WASTE_COLLECTION',
                             'ROAD_MAINTENANCE',
                             'STREETLIGHT_REPAIR'
                         ) NOT NULL,
    title                VARCHAR(180) NOT NULL,
    description          TEXT NOT NULL,
    address              VARCHAR(255) NOT NULL,
    status               ENUM('PENDING', 'APPROVED', 'IN_PROGRESS', 'COMPLETED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
    admin_notes          TEXT,
    citizen_id           BIGINT NOT NULL,
    department_id        BIGINT,
    assigned_officer_id  BIGINT,
    created_at           DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at           DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT uk_service_requests_number UNIQUE (request_number),
    CONSTRAINT fk_service_requests_citizen FOREIGN KEY (citizen_id) REFERENCES users (id) ON DELETE RESTRICT,
    CONSTRAINT fk_service_requests_department FOREIGN KEY (department_id) REFERENCES departments (id) ON DELETE SET NULL,
    CONSTRAINT fk_service_requests_officer FOREIGN KEY (assigned_officer_id) REFERENCES officers (id) ON DELETE SET NULL,
    INDEX idx_service_requests_status (status),
    INDEX idx_service_requests_type (service_type),
    INDEX idx_service_requests_citizen (citizen_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. ANNOUNCEMENTS
CREATE TABLE IF NOT EXISTS announcements (
    id                    BIGINT AUTO_INCREMENT PRIMARY KEY,
    title                 VARCHAR(200) NOT NULL,
    content               TEXT NOT NULL,
    category              VARCHAR(80) NOT NULL DEFAULT 'General',
    priority              ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL') NOT NULL DEFAULT 'MEDIUM',
    active                BOOLEAN NOT NULL DEFAULT TRUE,
    published_by_user_id  BIGINT,
    expires_at            DATETIME(6),
    created_at            DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at            DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_announcements_user FOREIGN KEY (published_by_user_id) REFERENCES users (id) ON DELETE SET NULL,
    INDEX idx_announcements_active (active),
    INDEX idx_announcements_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. FEEDBACK
CREATE TABLE IF NOT EXISTS feedback (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    citizen_id    BIGINT NOT NULL,
    complaint_id  BIGINT,
    rating        INT NOT NULL,
    comment       TEXT,
    created_at    DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    CONSTRAINT fk_feedback_citizen FOREIGN KEY (citizen_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_feedback_complaint FOREIGN KEY (complaint_id) REFERENCES complaints (id) ON DELETE SET NULL,
    CONSTRAINT chk_feedback_rating CHECK (rating BETWEEN 1 AND 5),
    INDEX idx_feedback_citizen (citizen_id),
    INDEX idx_feedback_complaint (complaint_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
