ALTER TABLE projects
    DROP FOREIGN KEY fk_project_team_leader;

ALTER TABLE projects
    MODIFY COLUMN team_leader_id VARCHAR(36) NULL;

ALTER TABLE projects
    ADD CONSTRAINT fk_project_team_leader
        FOREIGN KEY (team_leader_id) REFERENCES users (id);
