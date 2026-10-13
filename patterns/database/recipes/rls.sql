-- Tenant isolation for one table. Replace :table. Run as the owner in a migration.
ALTER TABLE :table ENABLE ROW LEVEL SECURITY;
ALTER TABLE :table FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON :table TO app_user
  USING (tenant_id = current_setting('app.tenant_id', true))
  WITH CHECK (tenant_id = current_setting('app.tenant_id', true));
-- FORCE applies to the owner too; give migrations/workers an explicit policy.
CREATE POLICY owner_all ON :table TO CURRENT_USER USING (true) WITH CHECK (true);
GRANT SELECT, INSERT, UPDATE, DELETE ON :table TO app_user;
