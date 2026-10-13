-- Least-privilege API role + tenant isolation. app_user itself is created by src/db/migrate.ts from
-- DATABASE_APP_URL (so no password lives in migrations). The owner role keeps full access for the
-- outbox relay, workers, migrations and Better Auth.
GRANT USAGE ON SCHEMA public TO app_user;
--> statement-breakpoint
-- Tenant data: full DML, filtered by row-level security below.
GRANT SELECT, INSERT, UPDATE, DELETE ON project, file, notification_message, notification_preference TO app_user;
--> statement-breakpoint
-- Audit trail is append-only for the API.
GRANT SELECT, INSERT ON audit_event TO app_user;
--> statement-breakpoint
-- The API only writes events; the relay (owner) publishes them.
GRANT INSERT ON outbox TO app_user;
--> statement-breakpoint
-- Identity, roles and sessions are reached only through Better Auth / PermissionsService (owner connection).
REVOKE ALL ON "user", session, account, verification, two_factor, passkey, organization, member, invitation, role, role_permission FROM app_user;
--> statement-breakpoint
ALTER TABLE project ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE project FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY tenant_isolation ON project TO app_user USING (tenant_id = current_setting('app.tenant_id', true)) WITH CHECK (tenant_id = current_setting('app.tenant_id', true));
--> statement-breakpoint
ALTER TABLE file ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE file FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY tenant_isolation ON file TO app_user USING (tenant_id = current_setting('app.tenant_id', true)) WITH CHECK (tenant_id = current_setting('app.tenant_id', true));
--> statement-breakpoint
ALTER TABLE notification_message ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE notification_message FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY tenant_isolation ON notification_message TO app_user USING (tenant_id = current_setting('app.tenant_id', true)) WITH CHECK (tenant_id = current_setting('app.tenant_id', true));
--> statement-breakpoint
ALTER TABLE notification_preference ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE notification_preference FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY tenant_isolation ON notification_preference TO app_user USING (tenant_id = current_setting('app.tenant_id', true)) WITH CHECK (tenant_id = current_setting('app.tenant_id', true));
--> statement-breakpoint
ALTER TABLE audit_event ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE audit_event FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY tenant_isolation ON audit_event TO app_user USING (tenant_id = current_setting('app.tenant_id', true)) WITH CHECK (tenant_id = current_setting('app.tenant_id', true));
--> statement-breakpoint
-- Owner-role policies: FORCE RLS applies to the owner too, so give it an explicit bypass policy.
CREATE POLICY owner_all ON project TO CURRENT_USER USING (true) WITH CHECK (true);
--> statement-breakpoint
CREATE POLICY owner_all ON file TO CURRENT_USER USING (true) WITH CHECK (true);
--> statement-breakpoint
CREATE POLICY owner_all ON notification_message TO CURRENT_USER USING (true) WITH CHECK (true);
--> statement-breakpoint
CREATE POLICY owner_all ON notification_preference TO CURRENT_USER USING (true) WITH CHECK (true);
--> statement-breakpoint
CREATE POLICY owner_all ON audit_event TO CURRENT_USER USING (true) WITH CHECK (true);
