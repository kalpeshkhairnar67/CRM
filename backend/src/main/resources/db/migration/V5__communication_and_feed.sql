CREATE TABLE conversations (
    id VARCHAR(36) NOT NULL,
    kind VARCHAR(16) NOT NULL,
    name VARCHAR(120) NULL,
    private_key VARCHAR(80) NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    UNIQUE KEY uk_conversation_private_key (private_key),
    CONSTRAINT ck_conversation_kind CHECK (kind IN ('GENERAL', 'PRIVATE'))
);

INSERT INTO conversations (id, kind, name)
VALUES ('00000000-0000-0000-0000-000000000001', 'GENERAL', 'General Chat');

CREATE TABLE conversation_members (
    conversation_id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    joined_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (conversation_id, user_id),
    KEY idx_conversation_member_user (user_id, joined_at),
    CONSTRAINT fk_conversation_member_conversation FOREIGN KEY (conversation_id) REFERENCES conversations (id),
    CONSTRAINT fk_conversation_member_user FOREIGN KEY (user_id) REFERENCES users (id)
);

CREATE TABLE messages (
    id VARCHAR(36) NOT NULL,
    conversation_id VARCHAR(36) NOT NULL,
    sender_id VARCHAR(36) NOT NULL,
    body VARCHAR(4000) NOT NULL,
    sent_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    KEY idx_message_conversation_sent (conversation_id, sent_at),
    KEY idx_message_sender_sent (sender_id, sent_at),
    CONSTRAINT fk_message_conversation FOREIGN KEY (conversation_id) REFERENCES conversations (id),
    CONSTRAINT fk_message_sender FOREIGN KEY (sender_id) REFERENCES users (id)
);

CREATE TABLE message_receipts (
    message_id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    delivered_at TIMESTAMP(6) NULL,
    read_at TIMESTAMP(6) NULL,
    PRIMARY KEY (message_id, user_id),
    KEY idx_message_receipt_unread (user_id, read_at),
    CONSTRAINT fk_message_receipt_message FOREIGN KEY (message_id) REFERENCES messages (id),
    CONSTRAINT fk_message_receipt_user FOREIGN KEY (user_id) REFERENCES users (id)
);

CREATE TABLE notifications (
    id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    notification_type VARCHAR(40) NOT NULL,
    title VARCHAR(180) NOT NULL,
    body VARCHAR(1000) NOT NULL,
    link VARCHAR(255) NULL,
    read_at TIMESTAMP(6) NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    KEY idx_notification_user_created (user_id, created_at),
    KEY idx_notification_user_unread (user_id, read_at),
    CONSTRAINT fk_notification_user FOREIGN KEY (user_id) REFERENCES users (id)
);

CREATE TABLE feed_updates (
    id VARCHAR(36) NOT NULL,
    author_id VARCHAR(36) NOT NULL,
    title VARCHAR(180) NOT NULL,
    starts_at TIMESTAMP(6) NOT NULL,
    place VARCHAR(180) NOT NULL,
    description VARCHAR(2000) NOT NULL,
    version BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    KEY idx_feed_starts_at (starts_at),
    CONSTRAINT fk_feed_author FOREIGN KEY (author_id) REFERENCES users (id)
);
