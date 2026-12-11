-- ============================================================================
-- SAKHI Security Verification Script (Read-Only / Rolled-Back Checks)
-- Run AFTER applying 202612110001_sakhi_rls_and_privilege_hardening.sql
-- ============================================================================

-- 1. Confirm RLS is enabled and policies exist on all 11 SAKHI tables
SELECT
  c.relname AS table_name,
  c.relrowsecurity AS rls_enabled,
  c.relforcerowsecurity AS rls_forced,
  (
    SELECT count(*)::int
    FROM pg_policies p
    WHERE p.schemaname = 'public' AND p.tablename = c.relname
  ) AS policy_count
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public'
  AND c.relname IN (
    'users', 'user_documents', 'user_health_profiles', 'daily_health_logs',
    'appointments', 'medications', 'cycle_logs', 'triage_logs',
    'wellness_logs', 'password_resets', 'push_tokens'
  )
ORDER BY c.relname;

-- 2. Confirm zero grants remain for anon, authenticated, or PUBLIC on SAKHI tables
SELECT table_name, grantee, privilege_type
FROM information_schema.role_table_grants
WHERE table_schema = 'public'
  AND table_name IN (
    'users', 'user_documents', 'user_health_profiles', 'daily_health_logs',
    'appointments', 'medications', 'cycle_logs', 'triage_logs',
    'wellness_logs', 'password_resets', 'push_tokens'
  )
  AND grantee IN ('anon', 'authenticated', 'PUBLIC');

-- 3. Confirm all policies on SAKHI tables (verify zero USING (true) rules)
SELECT tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN (
    'users', 'user_documents', 'user_health_profiles', 'daily_health_logs',
    'appointments', 'medications', 'cycle_logs', 'triage_logs',
    'wellness_logs', 'password_resets', 'push_tokens'
  )
ORDER BY tablename, policyname;

-- 4. Confirm tailoring tables were NOT altered (policies untouched)
SELECT c.relname AS tailoring_table, c.relrowsecurity AS rls_enabled
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public'
  AND c.relkind = 'r'
  AND c.relname NOT IN (
    'users', 'user_documents', 'user_health_profiles', 'daily_health_logs',
    'appointments', 'medications', 'cycle_logs', 'triage_logs',
    'wellness_logs', 'password_resets', 'push_tokens'
  )
ORDER BY c.relname;

-- 5. Rolled-back anon access test (every query should fail with permission denied)
BEGIN;
SET LOCAL ROLE anon;
-- Run one by one manually in psql / SQL editor if verifying individually:
-- SELECT count(*) FROM public.user_documents;
-- SELECT count(*) FROM public.password_resets;
-- SELECT count(*) FROM public.users;
ROLLBACK;
