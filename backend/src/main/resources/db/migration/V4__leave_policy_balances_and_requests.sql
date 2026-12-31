CREATE TABLE leave_policy (
    id BIGINT NOT NULL,
    paid_days_per_year INT NOT NULL DEFAULT 12,
    sick_days_per_year INT NOT NULL DEFAULT 12,
    sick_certificate_after_days INT NOT NULL DEFAULT 2,
    version BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT ck_leave_policy_singleton CHECK (id = 1),
    CONSTRAINT ck_leave_policy_days CHECK (
        paid_days_per_year >= 0 AND sick_days_per_year >= 0 AND sick_certificate_after_days >= 0
    )
);

INSERT INTO leave_policy (id, paid_days_per_year, sick_days_per_year, sick_certificate_after_days)
VALUES (1, 12, 12, 2);

CREATE TABLE leave_balances (
    id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    leave_year INT NOT NULL,
    leave_type VARCHAR(16) NOT NULL,
    entitled_days INT NOT NULL,
    used_days INT NOT NULL DEFAULT 0,
    version BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    UNIQUE KEY uk_leave_balance_user_year_type (user_id, leave_year, leave_type),
    KEY idx_leave_balance_year_type (leave_year, leave_type),
    CONSTRAINT fk_leave_balance_user FOREIGN KEY (user_id) REFERENCES users (id),
    CONSTRAINT ck_leave_balance_type CHECK (leave_type IN ('PAID', 'SICK')),
    CONSTRAINT ck_leave_balance_days CHECK (entitled_days >= 0 AND used_days >= 0)
);

CREATE TABLE leave_requests (
    id VARCHAR(36) NOT NULL,
    applicant_id VARCHAR(36) NOT NULL,
    leave_type VARCHAR(16) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    requested_days INT NOT NULL,
    reason VARCHAR(1000) NOT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'PENDING',
    decided_by VARCHAR(36) NULL,
    decided_at TIMESTAMP(6) NULL,
    decision_note VARCHAR(1000) NULL,
    version BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    KEY idx_leave_requests_applicant_created (applicant_id, created_at),
    KEY idx_leave_requests_status_dates (status, start_date, end_date),
    KEY idx_leave_requests_decider (decided_by, decided_at),
    CONSTRAINT fk_leave_request_applicant FOREIGN KEY (applicant_id) REFERENCES users (id),
    CONSTRAINT fk_leave_request_decider FOREIGN KEY (decided_by) REFERENCES users (id),
    CONSTRAINT ck_leave_request_type CHECK (leave_type IN ('PAID', 'SICK')),
    CONSTRAINT ck_leave_request_status CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
    CONSTRAINT ck_leave_request_dates CHECK (start_date <= end_date AND requested_days > 0)
);

CREATE TABLE leave_attachments (
    id VARCHAR(36) NOT NULL,
    request_id VARCHAR(36) NOT NULL,
    uploaded_by VARCHAR(36) NOT NULL,
    stored_filename VARCHAR(100) NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    content_type VARCHAR(100) NOT NULL,
    file_size BIGINT NOT NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    UNIQUE KEY uk_leave_attachment_request (request_id),
    CONSTRAINT fk_leave_attachment_request FOREIGN KEY (request_id) REFERENCES leave_requests (id),
    CONSTRAINT fk_leave_attachment_uploader FOREIGN KEY (uploaded_by) REFERENCES users (id),
    CONSTRAINT ck_leave_attachment_size CHECK (file_size > 0 AND file_size <= 5242880)
);
