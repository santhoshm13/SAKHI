# SAKHI – Database Migration Plan

**Supabase Project:** `sakhi` (`tpsolvvwzckdflbdaolu`)  
**Status:** **PENDING USER APPROVAL** — No SQL modifications have been executed against the live database yet.

---

## 1. Migration Files Prepared

1. **`supabase/migrations/202612110001_sakhi_rls_and_privilege_hardening.sql`**
   - Runs inside a single atomic `BEGIN ... COMMIT` transaction.
   - Enables Row Level Security (`ENABLE ROW LEVEL SECURITY`) on all **11 SAKHI tables**:
     `users`, `user_documents`, `user_health_profiles`, `daily_health_logs`, `appointments`, `medications`, `cycle_logs`, `triage_logs`, `wellness_logs`, `password_resets`, `push_tokens`.
   - Revokes **all table privileges** (`SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER`) and **all sequence privileges** (`USAGE, SELECT, UPDATE`) from `PUBLIC`, `anon`, and `authenticated`.
   - Creates two explicit RLS policies per SAKHI table (no wildcard `USING (true)` policies):
     - `sakhi_deny_client_<table>`: `AS RESTRICTIVE FOR ALL TO anon, authenticated USING (false) WITH CHECK (false)`
     - `sakhi_service_role_<table>`: `FOR ALL TO service_role USING ((SELECT auth.role()) = 'service_role') WITH CHECK ((SELECT auth.role()) = 'service_role')`

2. **`supabase/migrations/202612110002_sakhi_security_verification.sql`**
   - Read-only verification queries for RLS status, zero remaining client grants, policy inspection, verification that co-hosted tailoring tables are untouched, and rolled-back `SET LOCAL ROLE anon` access test.

---

## 2. Safety & Compatibility Assessment

- **Non-Destructive:** Zero `DROP`, `TRUNCATE`, `DELETE`, or column/type alterations. All 24 users, 231 `user_documents`, 53 `daily_health_logs`, 16 `user_health_profiles`, 7 `appointments`, 4 `medications`, 1 `cycle_logs`, and 2 `password_resets` remain untouched.
- **No App Downtime or Breakage:** SAKHI's Next.js API routes and Expo mobile API calls connect via `DATABASE_URL` as role `postgres` (`usebypassrls = true`) and authenticate via NextAuth + 30-day JWTs. Direct PostgREST `anon` and `authenticated` access is unused by SAKHI.
- **Co-Hosted Tailoring App Isolation:** The 18 tailoring tables (`addresses`, `orders`, `tailor_profiles`, `tailor_applications`, `stitching_jobs`, etc.), 18 `SECURITY DEFINER` tailoring functions, `on_auth_user_created` trigger, and 4 storage buckets are completely untouched.

---

## 3. Manual Execution & Verification Steps (After Approval)

1. Open **Supabase Dashboard** → Project `tpsolvvwzckdflbdaolu` → **SQL Editor**.
2. Paste and run `supabase/migrations/202612110001_sakhi_rls_and_privilege_hardening.sql`.
3. Confirm output commits cleanly with zero errors.
4. Run `supabase/migrations/202612110002_sakhi_security_verification.sql` in the SQL Editor and verify:
   - Query 1 returns **11 rows**, all with `rls_enabled = true` and `policy_count = 2`.
   - Query 2 returns **0 rows** (no remaining `anon`, `authenticated`, or `PUBLIC` grants on SAKHI tables).
   - Query 5 confirms `SET LOCAL ROLE anon; SELECT count(*) FROM public.user_documents;` fails with `permission denied`.
5. Open **Supabase Dashboard → Security Advisor** and click **Rerun linter**:
   - Confirm **`rls_disabled_in_public`** is **resolved** (0 SAKHI tables listed).
   - Confirm **`sensitive_columns_exposed`** is resolved for all SAKHI tables (`password_resets.token_hash`, `push_tokens.token`, `users.password_hash`, `user_documents.data`). *(See `REMAINING_SECURITY_RISKS.md` regarding co-hosted `tailor_profiles.invitation_token`.)*
6. Verify live SAKHI flows (`https://sakhi1.vercel.app` or local app): register, sign in (web & mobile), reset password, log cycle/pregnancy data, export data.
