CREATE TABLE company_accounts (
    id VARCHAR(36) NOT NULL,
    company_name VARCHAR(180) NOT NULL,
    account_number VARCHAR(80) NOT NULL,
    upi_id VARCHAR(120) NOT NULL DEFAULT '',
    opening_balance DECIMAL(14,2) NOT NULL DEFAULT 0,
    created_by VARCHAR(36) NOT NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    UNIQUE KEY uk_company_account_number (account_number),
    CONSTRAINT fk_company_account_creator FOREIGN KEY (created_by) REFERENCES users (id),
    CONSTRAINT ck_company_account_opening_balance CHECK (opening_balance >= 0)
);

CREATE TABLE finance_transactions (
    id VARCHAR(36) NOT NULL,
    account_id VARCHAR(36) NOT NULL,
    transaction_type VARCHAR(16) NOT NULL,
    category VARCHAR(100) NOT NULL,
    description VARCHAR(500) NOT NULL DEFAULT '',
    counterparty VARCHAR(180) NOT NULL DEFAULT '',
    amount DECIMAL(14,2) NOT NULL,
    payment_mode VARCHAR(40) NOT NULL,
    transaction_date DATE NOT NULL,
    created_by VARCHAR(36) NOT NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    KEY idx_finance_account_date (account_id, transaction_date),
    KEY idx_finance_type_date (transaction_type, transaction_date),
    CONSTRAINT fk_finance_transaction_account FOREIGN KEY (account_id) REFERENCES company_accounts (id),
    CONSTRAINT fk_finance_transaction_creator FOREIGN KEY (created_by) REFERENCES users (id),
    CONSTRAINT ck_finance_transaction_type CHECK (transaction_type IN ('INCOME', 'EXPENSE')),
    CONSTRAINT ck_finance_transaction_amount CHECK (amount > 0)
);

CREATE TABLE collection_links (
    id VARCHAR(36) NOT NULL,
    token_hash CHAR(64) NOT NULL,
    title VARCHAR(180) NOT NULL,
    category VARCHAR(16) NOT NULL,
    created_by VARCHAR(36) NOT NULL,
    expires_at TIMESTAMP(6) NOT NULL,
    used_at TIMESTAMP(6) NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    UNIQUE KEY uk_collection_token_hash (token_hash),
    KEY idx_collection_link_expiry (expires_at, used_at),
    CONSTRAINT fk_collection_link_creator FOREIGN KEY (created_by) REFERENCES users (id),
    CONSTRAINT ck_collection_link_category CHECK (category IN ('BUSINESS', 'GP', 'OTHER'))
);

CREATE TABLE collection_submissions (
    id VARCHAR(36) NOT NULL,
    link_id VARCHAR(36) NOT NULL,
    customer_name VARCHAR(180) NOT NULL,
    email VARCHAR(254) NOT NULL DEFAULT '',
    phone VARCHAR(40) NOT NULL DEFAULT '',
    place VARCHAR(180) NOT NULL DEFAULT '',
    company VARCHAR(180) NOT NULL DEFAULT '',
    purpose VARCHAR(180) NOT NULL DEFAULT '',
    budget VARCHAR(100) NOT NULL DEFAULT '',
    timeline VARCHAR(100) NOT NULL DEFAULT '',
    details VARCHAR(3000) NOT NULL,
    submitted_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    UNIQUE KEY uk_collection_submission_link (link_id),
    KEY idx_collection_submission_date (submitted_at),
    CONSTRAINT fk_collection_submission_link FOREIGN KEY (link_id) REFERENCES collection_links (id)
);

CREATE TABLE collection_files (
    id VARCHAR(36) NOT NULL,
    submission_id VARCHAR(36) NOT NULL,
    stored_filename VARCHAR(100) NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    content_type VARCHAR(100) NOT NULL,
    file_size BIGINT NOT NULL,
    created_at TIMESTAMP(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    PRIMARY KEY (id),
    UNIQUE KEY uk_collection_file_submission (submission_id),
    CONSTRAINT fk_collection_file_submission FOREIGN KEY (submission_id) REFERENCES collection_submissions (id),
    CONSTRAINT ck_collection_file_size CHECK (file_size > 0 AND file_size <= 5242880)
);
