ALTER TABLE collection_links
    ADD COLUMN executive_name VARCHAR(250) NOT NULL DEFAULT '';

ALTER TABLE collection_submissions
    ADD COLUMN filled_by VARCHAR(250) NOT NULL DEFAULT '',
    ADD COLUMN extra_data JSON NULL;
