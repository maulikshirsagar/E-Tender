-- ============================================================
-- E-Tender Platform - MySQL Schema & Seed Data
-- ============================================================

CREATE DATABASE IF NOT EXISTS etender_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE etender_db;

-- ============================================================
-- TABLE: roles
-- ============================================================
CREATE TABLE IF NOT EXISTS roles (
    id   BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE
);

-- ============================================================
-- TABLE: users
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
    id                BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name         VARCHAR(150)        NOT NULL,
    email             VARCHAR(150)        NOT NULL UNIQUE,
    mobile            VARCHAR(15),
    password          VARCHAR(255)        NOT NULL,
    organization_name VARCHAR(200),
    role_id           BIGINT              NOT NULL,
    status            ENUM('ACTIVE','INACTIVE','SUSPENDED') DEFAULT 'ACTIVE',
    created_at        DATETIME            DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_user_role FOREIGN KEY (role_id) REFERENCES roles(id)
);

-- ============================================================
-- TABLE: tenders
-- ============================================================
CREATE TABLE IF NOT EXISTS tenders (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    title       VARCHAR(255)   NOT NULL,
    description TEXT,
    category    VARCHAR(100),
    budget      DECIMAL(15,2),
    deadline    DATETIME,
    eligibility TEXT,
    status      ENUM('DRAFT','OPEN','CLOSED','AWARDED','CANCELLED') DEFAULT 'DRAFT',
    created_by  BIGINT         NOT NULL,
    created_at  DATETIME       DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_tender_user FOREIGN KEY (created_by) REFERENCES users(id)
);

-- ============================================================
-- TABLE: bids
-- ============================================================
CREATE TABLE IF NOT EXISTS bids (
    id                BIGINT AUTO_INCREMENT PRIMARY KEY,
    tender_id         BIGINT         NOT NULL,
    user_id           BIGINT         NOT NULL,
    bid_amount        DECIMAL(15,2)  NOT NULL,
    proposal_text     TEXT,
    status            ENUM('PENDING','APPROVED','REJECTED','WITHDRAWN') DEFAULT 'PENDING',
    evaluation_remark TEXT,
    submitted_at      DATETIME       DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_bid_tender FOREIGN KEY (tender_id) REFERENCES tenders(id),
    CONSTRAINT fk_bid_user   FOREIGN KEY (user_id)   REFERENCES users(id)
);

-- ============================================================
-- TABLE: documents
-- ============================================================
CREATE TABLE IF NOT EXISTS documents (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    file_name           VARCHAR(255)  NOT NULL,
    file_type           VARCHAR(100),
    file_path           VARCHAR(500)  NOT NULL,
    tender_id           BIGINT,
    bid_id              BIGINT,
    uploaded_by         BIGINT        NOT NULL,
    verification_status ENUM('PENDING','VERIFIED','REJECTED') DEFAULT 'PENDING',
    uploaded_at         DATETIME      DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_doc_tender FOREIGN KEY (tender_id) REFERENCES tenders(id),
    CONSTRAINT fk_doc_bid    FOREIGN KEY (bid_id)    REFERENCES bids(id),
    CONSTRAINT fk_doc_user   FOREIGN KEY (uploaded_by) REFERENCES users(id)
);

-- ============================================================
-- TABLE: contracts
-- ============================================================
CREATE TABLE IF NOT EXISTS contracts (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    tender_id       BIGINT NOT NULL UNIQUE,
    bid_id          BIGINT NOT NULL,
    allotted_to     BIGINT NOT NULL,
    contract_status ENUM('PENDING','APPROVED','REJECTED','ACTIVE','COMPLETED') DEFAULT 'PENDING',
    award_date      DATE,
    contract_file   VARCHAR(500),
    CONSTRAINT fk_contract_tender FOREIGN KEY (tender_id)   REFERENCES tenders(id),
    CONSTRAINT fk_contract_bid    FOREIGN KEY (bid_id)      REFERENCES bids(id),
    CONSTRAINT fk_contract_user   FOREIGN KEY (allotted_to) REFERENCES users(id)
);

-- ============================================================
-- TABLE: notifications
-- ============================================================
CREATE TABLE IF NOT EXISTS notifications (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    title       VARCHAR(255) NOT NULL,
    message     TEXT         NOT NULL,
    target_role VARCHAR(50)  DEFAULT 'ALL',
    created_at  DATETIME     DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- TABLE: feedback
-- ============================================================
CREATE TABLE IF NOT EXISTS feedback (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id    BIGINT  NOT NULL,
    rating     INT     NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment    TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_feedback_user FOREIGN KEY (user_id) REFERENCES users(id)
);

-- ============================================================
-- TABLE: contact_messages
-- ============================================================
CREATE TABLE IF NOT EXISTS contact_messages (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    name       VARCHAR(150) NOT NULL,
    email      VARCHAR(150) NOT NULL,
    subject    VARCHAR(255),
    message    TEXT         NOT NULL,
    created_at DATETIME     DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- TABLE: about_content
-- ============================================================
CREATE TABLE IF NOT EXISTS about_content (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    title       VARCHAR(255) NOT NULL,
    description TEXT,
    updated_at  DATETIME     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================================
-- SEED DATA
-- ============================================================

-- Roles
INSERT INTO roles (name) VALUES ('ADMIN'), ('USER') ON DUPLICATE KEY UPDATE name = name;

-- Admin user  (password = Admin@123  BCrypt hash)
INSERT INTO users (full_name, email, mobile, password, organization_name, role_id, status)
VALUES (
    'System Administrator',
    'admin@etender.com',
    '9000000001',
    '$2a$10$N.zmdr9k7uOCQb376NoUnuTJ8iAt6Z5EHsM8lE9lBOsl7iKTVEFDa',
    'Government Procurement Dept',
    1,
    'ACTIVE'
) ON DUPLICATE KEY UPDATE email = email;

-- Supplier user  (password = User@123  BCrypt hash)
INSERT INTO users (full_name, email, mobile, password, organization_name, role_id, status)
VALUES (
    'Rajesh Kumar',
    'supplier@etender.com',
    '9000000002',
    '$2a$10$8K1p/a0dL1LXMIgoEDFrwOfMQsAmiz1sqitPEToW4ZVqb7DWbwZqK',
    'Kumar Constructions Pvt. Ltd.',
    2,
    'ACTIVE'
) ON DUPLICATE KEY UPDATE email = email;

-- Sample Tenders
INSERT INTO tenders (title, description, category, budget, deadline, eligibility, status, created_by)
SELECT
    'Road Construction - NH-48 Bypass',
    'Construction of a 12 km two-lane road bypass for NH-48 near Pune city limits.',
    'Infrastructure',
    50000000.00,
    DATE_ADD(NOW(), INTERVAL 30 DAY),
    'Minimum 5 years experience in road construction. ISO certified firms only.',
    'OPEN',
    u.id
FROM users u WHERE u.email = 'admin@etender.com'
LIMIT 1;

INSERT INTO tenders (title, description, category, budget, deadline, eligibility, status, created_by)
SELECT
    'IT Infrastructure Upgrade - Government Office',
    'Supply, installation and configuration of 200 desktop computers, networking, and security systems.',
    'Technology',
    8000000.00,
    DATE_ADD(NOW(), INTERVAL 20 DAY),
    'Registered IT company with GST. Minimum turnover 1 Crore per year.',
    'OPEN',
    u.id
FROM users u WHERE u.email = 'admin@etender.com'
LIMIT 1;

INSERT INTO tenders (title, description, category, budget, deadline, eligibility, status, created_by)
SELECT
    'Annual Office Stationery Supply',
    'Supply of stationery and office materials for 50 government departments for FY 2025-26.',
    'Goods & Supplies',
    500000.00,
    DATE_ADD(NOW(), INTERVAL 15 DAY),
    'MSMEs preferred. Valid trade license required.',
    'OPEN',
    u.id
FROM users u WHERE u.email = 'admin@etender.com'
LIMIT 1;

INSERT INTO tenders (title, description, category, budget, deadline, eligibility, status, created_by)
SELECT
    'Solar Panel Installation - Municipal Buildings',
    'Installation of 500 KW rooftop solar panels across 10 municipal buildings.',
    'Energy',
    12000000.00,
    DATE_ADD(NOW(), INTERVAL -5 DAY),
    'MNRE certified installer with minimum 3 similar projects.',
    'CLOSED',
    u.id
FROM users u WHERE u.email = 'admin@etender.com'
LIMIT 1;

-- Sample Notifications
INSERT INTO notifications (title, message, target_role) VALUES
    ('Platform Launch', 'Welcome to the E-Tender Platform. Browse active tenders and submit your bids.', 'ALL'),
    ('New Tender Published', 'A new tender for Road Construction has been published. Deadline: 30 days.', 'USER'),
    ('System Maintenance', 'Scheduled maintenance on Sunday 2 AM - 4 AM. Services may be briefly unavailable.', 'ALL');

-- About Content
INSERT INTO about_content (title, description) VALUES
    ('About E-Tender Platform', 
     'The E-Tender Platform is a government-grade digital procurement portal that brings transparency, efficiency, and accountability to public tendering. Our system enables organizations to publish tenders online, collect bids digitally, verify documents, and allot contracts—all within a secure, auditable framework. We aim to eliminate corruption, reduce paperwork, and speed up the procurement lifecycle for all stakeholders.');

-- Sample Feedback
INSERT INTO feedback (user_id, rating, comment)
SELECT u.id, 5, 'Excellent platform! Very easy to submit bids and track status in real time.'
FROM users u WHERE u.email = 'supplier@etender.com';
