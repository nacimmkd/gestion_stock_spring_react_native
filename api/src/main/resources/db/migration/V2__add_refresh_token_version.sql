ALTER TABLE users
    ADD COLUMN refresh_token_version integer NOT NULL DEFAULT 0;
