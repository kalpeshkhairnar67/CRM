CREATE TABLE employee_profile_files (
    id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    uploaded_by VARCHAR(36) NOT NULL,
    stored_filename VARCHAR(255) NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    content_type VARCHAR(160) NOT NULL,
    file_size BIGINT NOT NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    KEY idx_employee_profile_files_user_date (user_id, created_at),
    CONSTRAINT fk_employee_profile_files_user FOREIGN KEY (user_id) REFERENCES users (id),
    CONSTRAINT fk_employee_profile_files_uploader FOREIGN KEY (uploaded_by) REFERENCES users (id),
    CONSTRAINT ck_employee_profile_file_size CHECK (file_size > 0 AND file_size <= 5242880)
);
