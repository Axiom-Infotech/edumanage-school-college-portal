-- Existing PostgreSQL installations only; fresh installs include this column.
ALTER TABLE assignments ADD COLUMN IF NOT EXISTS classroom_url TEXT;
