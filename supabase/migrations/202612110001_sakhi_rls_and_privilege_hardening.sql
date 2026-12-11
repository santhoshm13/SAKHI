-- ============================================================================
-- SAKHI Security Migration 0001: Enable RLS & Revoke Client Role Privileges
-- Target Supabase Project: tpsolvvwzckdflbdaolu
--
-- NON-DESTRUCTIVE GUARANTEE:
--   - Does NOT drop, alter, or delete any tables, columns, rows, or users.
--   - Does NOT modify any co-hosted tailoring-app tables, policies, functions,
--     triggers, or storage buckets.
--   - Does NOT break SAKHI's NextAuth web sessions or mobile JWT auth, because
--     SAKHI connects exclusively from Next.js server routes using the backend
--     PostgreSQL role (with BYPASSRLS) and enforces ownership in server code.
--
-- REVIEW CAREFULLY BEFORE EXECUTING ON LIVE SUPABASE DATABASE.
-- ============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- 1. Enable Row Level Security (RLS) on all 11 SAKHI tables in public schema
-- ----------------------------------------------------------------------------
ALTER TABLE IF EXISTS public.users                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.user_documents        ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.user_health_profiles  ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.daily_health_logs     ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.appointments          ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.medications           ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.cycle_logs            ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.triage_logs           ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.wellness_logs         ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.password_resets       ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.push_tokens           ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- 2. Revoke excessive PostgREST privileges from PUBLIC, anon, authenticated
--    (Eliminates direct PostgREST reads/writes and sensitive column exposure:
--     users.password_hash, password_resets.token_hash, push_tokens.token,
--     and user_documents.data)
-- ----------------------------------------------------------------------------
REVOKE ALL PRIVILEGES ON TABLE
  public.users,
  public.user_documents,
  public.user_health_profiles,
  public.daily_health_logs,
  public.appointments,
  public.medications,
  public.cycle_logs,
  public.triage_logs,
  public.wellness_logs,
  public.password_resets,
  public.push_tokens
FROM PUBLIC, anon, authenticated;

-- Revoke sequence usage on SAKHI serial primary keys from client API roles
REVOKE ALL PRIVILEGES ON SEQUENCE
  public.users_id_seq,
  public.user_health_profiles_id_seq,
  public.daily_health_logs_id_seq,
  public.appointments_id_seq,
  public.medications_id_seq,
  public.cycle_logs_id_seq,
  public.triage_logs_id_seq,
  public.wellness_logs_id_seq
FROM PUBLIC, anon, authenticated;

-- ----------------------------------------------------------------------------
-- 3. Explicit RLS policies (role-scoped, never permissive wildcard rules)
--    - Client API roles (anon, authenticated): explicitly denied via
--      RESTRICTIVE policy because SAKHI uses NextAuth + backend PostgreSQL,
--      not Supabase Auth (0 rows in public.users.uuid match auth.users.id).
--    - Backend service_role: explicitly scoped via auth.role() = 'service_role'
--      while PostgreSQL `postgres` backend role operates via server routes.
-- ----------------------------------------------------------------------------
DO $$
DECLARE
  tbl TEXT;
  sakhi_tables TEXT[] := ARRAY[
    'users',
    'user_documents',
    'user_health_profiles',
    'daily_health_logs',
    'appointments',
    'medications',
    'cycle_logs',
    'triage_logs',
    'wellness_logs',
    'password_resets',
    'push_tokens'
  ];
BEGIN
  FOREACH tbl IN ARRAY sakhi_tables LOOP
    IF to_regclass(format('public.%I', tbl)) IS NOT NULL THEN
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', 'sakhi_deny_client_' || tbl, tbl);
      EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', 'sakhi_service_role_' || tbl, tbl);

      -- Explicitly block direct anonymous and Supabase-authenticated PostgREST access
      EXECUTE format(
        'CREATE POLICY %I ON public.%I AS RESTRICTIVE FOR ALL TO anon, authenticated USING (false) WITH CHECK (false)',
        'sakhi_deny_client_' || tbl,
        tbl
      );

      -- Allow authorized server-side Supabase service_role operations with explicit role check
      EXECUTE format(
        'CREATE POLICY %I ON public.%I FOR ALL TO service_role USING ((SELECT auth.role()) = ''service_role'') WITH CHECK ((SELECT auth.role()) = ''service_role'')',
        'sakhi_service_role_' || tbl,
        tbl
      );
    END IF;
  END LOOP;
END $$;

COMMIT;
