ALTER TABLE attendance_sessions
    ADD COLUMN work_mode VARCHAR(3) NOT NULL DEFAULT 'WFO',
    ADD CONSTRAINT ck_attendance_work_mode CHECK (work_mode IN ('WFO', 'WFH'));
