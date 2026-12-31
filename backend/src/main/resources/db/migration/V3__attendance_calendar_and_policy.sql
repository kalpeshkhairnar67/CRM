CREATE TABLE attendance_policy (
    id BIGINT NOT NULL,
    work_start TIME NOT NULL DEFAULT '09:30:00',
    work_end TIME NOT NULL DEFAULT '18:30:00',
    weekly_target_hours INT NOT NULL DEFAULT 45,
    late_threshold_minutes INT NOT NULL DEFAULT 270,
    overtime_review_hours INT NOT NULL DEFAULT 12,
    timezone VARCHAR(40) NOT NULL DEFAULT 'Asia/Kolkata',
    version BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    CONSTRAINT ck_attendance_policy_singleton CHECK (id = 1),
    CONSTRAINT ck_attendance_policy_times CHECK (work_start < work_end),
    CONSTRAINT ck_attendance_policy_positive CHECK (weekly_target_hours > 0 AND late_threshold_minutes >= 0 AND overtime_review_hours > 0)
);

INSERT INTO attendance_policy (
    id, work_start, work_end, weekly_target_hours, late_threshold_minutes, overtime_review_hours, timezone
) VALUES (1, '09:30:00', '18:30:00', 45, 270, 12, 'Asia/Kolkata');

CREATE TABLE office_calendar_days (
    calendar_date DATE NOT NULL,
    day_type VARCHAR(24) NOT NULL,
    label VARCHAR(160) NULL,
    created_by VARCHAR(36) NULL,
    version BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (calendar_date),
    KEY idx_office_calendar_type_date (day_type, calendar_date),
    CONSTRAINT fk_office_calendar_creator FOREIGN KEY (created_by) REFERENCES users (id),
    CONSTRAINT ck_office_calendar_type CHECK (day_type IN ('HOLIDAY', 'OFF_DAY', 'WORKING_SATURDAY'))
);

CREATE TABLE attendance_sessions (
    id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    started_at TIMESTAMP(6) NOT NULL,
    checked_out_at TIMESTAMP(6) NULL,
    session_type VARCHAR(16) NOT NULL,
    close_reason VARCHAR(24) NULL,
    overtime_review_required BOOLEAN NOT NULL DEFAULT FALSE,
    segment_group_id VARCHAR(36) NOT NULL,
    open_user_id VARCHAR(36) GENERATED ALWAYS AS (
        CASE WHEN checked_out_at IS NULL THEN user_id ELSE NULL END
    ) STORED,
    version BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    UNIQUE KEY uk_attendance_one_open_session (open_user_id),
    KEY idx_attendance_user_start (user_id, started_at),
    KEY idx_attendance_open_type (session_type, checked_out_at, started_at),
    KEY idx_attendance_review (overtime_review_required, session_type),
    CONSTRAINT fk_attendance_user FOREIGN KEY (user_id) REFERENCES users (id),
    CONSTRAINT ck_attendance_type CHECK (session_type IN ('REGULAR', 'OVERTIME')),
    CONSTRAINT ck_attendance_close_reason CHECK (close_reason IS NULL OR close_reason IN ('MANUAL', 'AUTO_CHECKOUT', 'AUTO_SPLIT', 'ADMIN_CORRECTION'))
);

CREATE TABLE attendance_corrections (
    id VARCHAR(36) NOT NULL,
    session_id VARCHAR(36) NOT NULL,
    corrected_by VARCHAR(36) NOT NULL,
    previous_check_out_at TIMESTAMP(6) NULL,
    corrected_check_out_at TIMESTAMP(6) NOT NULL,
    reason VARCHAR(500) NOT NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    KEY idx_attendance_correction_session (session_id, created_at),
    CONSTRAINT fk_attendance_correction_session FOREIGN KEY (session_id) REFERENCES attendance_sessions (id),
    CONSTRAINT fk_attendance_correction_actor FOREIGN KEY (corrected_by) REFERENCES users (id)
);
