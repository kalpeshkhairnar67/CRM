ALTER TABLE collection_links
    ADD COLUMN revoked_at TIMESTAMP(6) NULL AFTER used_at,
    ADD KEY idx_collection_link_revoked (revoked_at);
