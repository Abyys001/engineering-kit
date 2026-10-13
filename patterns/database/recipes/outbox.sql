-- Transactional outbox (Drizzle schema: backend/database/outbox.ts). The relay selects unpublished rows
-- with FOR UPDATE SKIP LOCKED, so a partial index keeps that scan small.
CREATE TABLE outbox (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  tenant_id text,
  topic text NOT NULL,
  payload jsonb NOT NULL,
  attempts integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz,
  last_error text
);
CREATE INDEX outbox_unpublished ON outbox (id) WHERE published_at IS NULL;
GRANT INSERT ON outbox TO app_user;
-- Housekeeping (scheduled job): DELETE FROM outbox WHERE published_at < now() - interval '7 days';
