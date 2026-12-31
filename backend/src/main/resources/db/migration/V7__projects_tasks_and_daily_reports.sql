CREATE TABLE projects (
    id VARCHAR(36) NOT NULL,
    name VARCHAR(180) NOT NULL,
    client VARCHAR(180) NOT NULL,
    project_manager_id VARCHAR(36) NULL,
    team_leader_id VARCHAR(36) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NULL,
    description VARCHAR(2000) NOT NULL,
    requirements TEXT NOT NULL,
    status VARCHAR(16) NOT NULL DEFAULT 'ONGOING',
    created_by VARCHAR(36) NOT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    KEY idx_project_manager_status (project_manager_id, status),
    KEY idx_project_team_leader_status (team_leader_id, status),
    CONSTRAINT fk_project_manager FOREIGN KEY (project_manager_id) REFERENCES users (id),
    CONSTRAINT fk_project_team_leader FOREIGN KEY (team_leader_id) REFERENCES users (id),
    CONSTRAINT fk_project_creator FOREIGN KEY (created_by) REFERENCES users (id),
    CONSTRAINT ck_project_status CHECK (status IN ('ONGOING', 'COMPLETED', 'ON_HOLD')),
    CONSTRAINT ck_project_dates CHECK (end_date IS NULL OR start_date <= end_date)
);

CREATE TABLE project_members (
    project_id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    member_role VARCHAR(24) NOT NULL DEFAULT 'MEMBER',
    joined_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (project_id, user_id),
    KEY idx_project_member_user (user_id, joined_at),
    CONSTRAINT fk_project_member_project FOREIGN KEY (project_id) REFERENCES projects (id),
    CONSTRAINT fk_project_member_user FOREIGN KEY (user_id) REFERENCES users (id),
    CONSTRAINT ck_project_member_role CHECK (member_role IN ('MEMBER', 'TEAM_LEADER', 'PROJECT_MANAGER'))
);

CREATE TABLE project_modules (
    id VARCHAR(36) NOT NULL,
    project_id VARCHAR(36) NOT NULL,
    name VARCHAR(180) NOT NULL,
    description VARCHAR(1000) NOT NULL DEFAULT '',
    status VARCHAR(16) NOT NULL DEFAULT 'PENDING',
    version BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    KEY idx_project_module_project (project_id, status),
    CONSTRAINT fk_project_module_project FOREIGN KEY (project_id) REFERENCES projects (id),
    CONSTRAINT ck_project_module_status CHECK (status IN ('PENDING', 'IN_PROGRESS', 'COMPLETED'))
);

CREATE TABLE tasks (
    id VARCHAR(36) NOT NULL,
    project_id VARCHAR(36) NOT NULL,
    assignee_id VARCHAR(36) NOT NULL,
    created_by VARCHAR(36) NOT NULL,
    title VARCHAR(180) NOT NULL,
    priority VARCHAR(16) NOT NULL DEFAULT 'MEDIUM',
    due_date DATE NULL,
    description VARCHAR(2000) NOT NULL DEFAULT '',
    status VARCHAR(16) NOT NULL DEFAULT 'PENDING',
    version BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    KEY idx_task_project_status (project_id, status),
    KEY idx_task_assignee_status (assignee_id, status),
    KEY idx_task_due_date (due_date),
    CONSTRAINT fk_task_project FOREIGN KEY (project_id) REFERENCES projects (id),
    CONSTRAINT fk_task_assignee FOREIGN KEY (assignee_id) REFERENCES users (id),
    CONSTRAINT fk_task_creator FOREIGN KEY (created_by) REFERENCES users (id),
    CONSTRAINT ck_task_priority CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'URGENT')),
    CONSTRAINT ck_task_status CHECK (status IN ('PENDING', 'IN_PROGRESS', 'COMPLETED'))
);

CREATE TABLE task_comments (
    id VARCHAR(36) NOT NULL,
    task_id VARCHAR(36) NOT NULL,
    author_id VARCHAR(36) NOT NULL,
    body VARCHAR(2000) NOT NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    KEY idx_task_comment_created (task_id, created_at),
    CONSTRAINT fk_task_comment_task FOREIGN KEY (task_id) REFERENCES tasks (id),
    CONSTRAINT fk_task_comment_author FOREIGN KEY (author_id) REFERENCES users (id)
);

CREATE TABLE daily_reports (
    id VARCHAR(36) NOT NULL,
    project_id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    report_date DATE NOT NULL,
    work_done VARCHAR(3000) NOT NULL,
    hours DECIMAL(4,2) NOT NULL,
    blockers VARCHAR(2000) NOT NULL DEFAULT '',
    next_plan VARCHAR(2000) NOT NULL DEFAULT '',
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    UNIQUE KEY uk_daily_report_user_project_date (user_id, project_id, report_date),
    KEY idx_daily_report_project_date (project_id, report_date),
    KEY idx_daily_report_user_date (user_id, report_date),
    CONSTRAINT fk_daily_report_project FOREIGN KEY (project_id) REFERENCES projects (id),
    CONSTRAINT fk_daily_report_user FOREIGN KEY (user_id) REFERENCES users (id),
    CONSTRAINT ck_daily_report_hours CHECK (hours >= 0 AND hours <= 24)
);
