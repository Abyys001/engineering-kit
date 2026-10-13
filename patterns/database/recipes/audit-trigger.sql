-- Row-level change history for tables where every column change must be provable at the DB level
-- (complements backend/audit-log, which records *business* events with a hash chain).
CREATE TABLE audit_row_change (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  tenant_id text,
  table_name text NOT NULL,
  row_id text NOT NULL,
  op text NOT NULL CHECK (op IN ('INSERT', 'UPDATE', 'DELETE')),
  actor_id text DEFAULT nullif(current_setting('app.user_id', true), ''),
  changed jsonb NOT NULL,
  at timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION audit_row_change() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  old_j jsonb := CASE WHEN TG_OP <> 'INSERT' THEN to_jsonb(OLD) END;
  new_j jsonb := CASE WHEN TG_OP <> 'DELETE' THEN to_jsonb(NEW) END;
  diff jsonb;
BEGIN
  IF TG_OP = 'UPDATE' THEN
    SELECT jsonb_object_agg(key, jsonb_build_object('old', old_j -> key, 'new', value)) INTO diff
    FROM jsonb_each(new_j) WHERE old_j -> key IS DISTINCT FROM value AND key NOT IN ('updated_at');
    IF diff IS NULL THEN RETURN NEW; END IF;
  ELSE
    diff := coalesce(new_j, old_j);
  END IF;
  INSERT INTO audit_row_change (tenant_id, table_name, row_id, op, changed)
  VALUES (coalesce(new_j, old_j) ->> 'tenant_id', TG_TABLE_NAME, coalesce(new_j, old_j) ->> 'id', TG_OP, diff);
  RETURN coalesce(NEW, OLD);
END $$;

-- Per table:
-- CREATE TRIGGER project_audit AFTER INSERT OR UPDATE OR DELETE ON project FOR EACH ROW EXECUTE FUNCTION audit_row_change();
REVOKE ALL ON audit_row_change FROM app_user;
