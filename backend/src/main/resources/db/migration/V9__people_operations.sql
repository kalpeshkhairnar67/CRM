CREATE TABLE complaints (
    id VARCHAR(36) NOT NULL,
    submitter_id VARCHAR(36) NOT NULL,
    category VARCHAR(80) NOT NULL,
    subject VARCHAR(180) NOT NULL,
    description VARCHAR(3000) NOT NULL,
    urgency VARCHAR(16) NOT NULL DEFAULT 'MEDIUM',
    anonymous BOOLEAN NOT NULL DEFAULT FALSE,
    status VARCHAR(16) NOT NULL DEFAULT 'OPEN',
    resolution VARCHAR(2000) NOT NULL DEFAULT '',
    submitted_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    KEY idx_complaint_submitter (submitter_id, submitted_at),
    KEY idx_complaint_status (status, urgency, submitted_at),
    CONSTRAINT fk_complaint_submitter FOREIGN KEY (submitter_id) REFERENCES users (id),
    CONSTRAINT ck_complaint_urgency CHECK (urgency IN ('LOW', 'MEDIUM', 'HIGH', 'URGENT')),
    CONSTRAINT ck_complaint_status CHECK (status IN ('OPEN', 'IN_REVIEW', 'RESOLVED', 'CLOSED'))
);

CREATE TABLE performance_reviews (
    id VARCHAR(36) NOT NULL,
    employee_id VARCHAR(36) NOT NULL,
    reviewer_id VARCHAR(36) NOT NULL,
    rating TINYINT NOT NULL,
    review VARCHAR(2000) NOT NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    KEY idx_performance_employee_date (employee_id, created_at),
    CONSTRAINT fk_performance_employee FOREIGN KEY (employee_id) REFERENCES users (id),
    CONSTRAINT fk_performance_reviewer FOREIGN KEY (reviewer_id) REFERENCES users (id),
    CONSTRAINT ck_performance_rating CHECK (rating BETWEEN 1 AND 5)
);

CREATE TABLE hiring_candidates (
    id VARCHAR(36) NOT NULL,
    full_name VARCHAR(180) NOT NULL,
    email VARCHAR(254) NOT NULL,
    phone VARCHAR(30) NOT NULL DEFAULT '',
    job_title VARCHAR(180) NOT NULL,
    experience_years DECIMAL(4,1) NOT NULL DEFAULT 0,
    skills VARCHAR(1000) NOT NULL DEFAULT '',
    source VARCHAR(80) NOT NULL DEFAULT '',
    status VARCHAR(16) NOT NULL DEFAULT 'NEW',
    created_by VARCHAR(36) NOT NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    KEY idx_hiring_status_date (status, created_at),
    KEY idx_hiring_email (email),
    CONSTRAINT fk_hiring_creator FOREIGN KEY (created_by) REFERENCES users (id),
    CONSTRAINT ck_hiring_status CHECK (status IN ('NEW', 'SCREENING', 'INTERVIEW', 'SELECTED', 'REJECTED')),
    CONSTRAINT ck_hiring_experience CHECK (experience_years >= 0 AND experience_years <= 80)
);

CREATE TABLE employee_onboardings (
    id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    start_date DATE NOT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'IN_PROGRESS',
    created_by VARCHAR(36) NOT NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    UNIQUE KEY uk_onboarding_user (user_id),
    KEY idx_onboarding_status_start (status, start_date),
    CONSTRAINT fk_onboarding_user FOREIGN KEY (user_id) REFERENCES users (id),
    CONSTRAINT fk_onboarding_creator FOREIGN KEY (created_by) REFERENCES users (id),
    CONSTRAINT ck_onboarding_status CHECK (status IN ('IN_PROGRESS', 'COMPLETED'))
);

CREATE TABLE onboarding_items (
    id VARCHAR(36) NOT NULL,
    onboarding_id VARCHAR(36) NOT NULL,
    title VARCHAR(180) NOT NULL,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    completed_at TIMESTAMP(6) NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    KEY idx_onboarding_item_parent (onboarding_id, created_at),
    CONSTRAINT fk_onboarding_item_parent FOREIGN KEY (onboarding_id) REFERENCES employee_onboardings (id)
);

CREATE TABLE hr_files (
    id VARCHAR(36) NOT NULL,
    candidate_id VARCHAR(36) NULL,
    onboarding_id VARCHAR(36) NULL,
    uploaded_by VARCHAR(36) NOT NULL,
    stored_filename VARCHAR(100) NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    content_type VARCHAR(100) NOT NULL,
    file_size BIGINT NOT NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    KEY idx_hr_file_candidate (candidate_id, created_at),
    KEY idx_hr_file_onboarding (onboarding_id, created_at),
    CONSTRAINT fk_hr_file_candidate FOREIGN KEY (candidate_id) REFERENCES hiring_candidates (id),
    CONSTRAINT fk_hr_file_onboarding FOREIGN KEY (onboarding_id) REFERENCES employee_onboardings (id),
    CONSTRAINT fk_hr_file_uploader FOREIGN KEY (uploaded_by) REFERENCES users (id),
    CONSTRAINT ck_hr_file_target CHECK ((candidate_id IS NOT NULL) <> (onboarding_id IS NOT NULL)),
    CONSTRAINT ck_hr_file_size CHECK (file_size > 0 AND file_size <= 5242880)
);
