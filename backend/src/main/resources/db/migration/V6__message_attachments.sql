CREATE TABLE message_attachments (
    id VARCHAR(36) NOT NULL,
    message_id VARCHAR(36) NOT NULL,
    stored_filename VARCHAR(100) NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    content_type VARCHAR(100) NOT NULL,
    file_size BIGINT NOT NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    UNIQUE KEY uk_message_attachment_message (message_id),
    CONSTRAINT fk_message_attachment_message FOREIGN KEY (message_id) REFERENCES messages (id),
    CONSTRAINT ck_message_attachment_size CHECK (file_size > 0 AND file_size <= 5242880)
);
