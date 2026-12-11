# SAKHI – Remaining Security Risks

1. **Live Supabase Migration Not Yet Applied (Pending User Approval)**
   - Until `supabase/migrations/202612110001_sakhi_rls_and_privilege_hardening.sql` is executed on project `tpsolvvwzckdflbdaolu`, the live database still has RLS disabled on the 8 identified SAKHI tables (`user_documents`, `appointments`, `medications`, `cycle_logs`, `password_resets`, `triage_logs`, `wellness_logs`, `push_tokens`) and `GRANT ALL` permissions for `anon`/`authenticated`.
   - *Action:* Apply the migration manually via Supabase SQL Editor after review (`DATABASE_MIGRATION_PLAN.md`).

2. **Co-Hosted Tailoring Application Tables, Functions & Storage (Left Intentionally Untouched)**
   The same Supabase database (`tpsolvvwzckdflbdaolu`) hosts 18 tables, 18 `SECURITY DEFINER` functions, 1 auth trigger, and 4 public storage buckets for a separate tailoring application. Per task scope, none were altered:
   - **`tailor_profiles` (`sensitive_columns_exposed` risk):** Policy `"Tailors can view their own profile"` includes `(auth.role() = 'authenticated')`, which permits any Supabase-authenticated user to query `tailor_profiles.invitation_token` and workshop PII via PostgREST.
   - **`tailor_applications`, `tailor_application_history`, `tailor_account_audit_logs`:** Select/update policies allow any `authenticated` role caller (`auth.role() = 'authenticated'`) rather than an explicit admin role/claim, and `tailor_applications` allows unrestricted public `INSERT` (`with_check = true`).
   - **`SECURITY DEFINER` functions (`18` functions in `public`):** All 18 tailoring/auth functions (`handle_new_user`, `admin_*`, `claim_stitching_job`, `tailor_activate_account_with_token`, etc.) have `proconfig = null` (mutable `search_path`).
   - **Supabase Storage Buckets (`4` public buckets):** `customer-designs`, `garment-photos`, `profile-avatars`, and `tailor-applications` are configured as `public: true` with open upload/view policies on `tailor-applications`.

3. **Backend PostgreSQL `BYPASSRLS` Role Model**
   - SAKHI's backend connects via `DATABASE_URL` as `postgres` (`usebypassrls = true`), so database RLS protects against PostgREST (`anon`/`authenticated`) exposure while API route handlers remain the enforcement boundary for user-to-user isolation.
   - Dedicated lower-privilege database role separation (non-`BYPASSRLS` app role with session context) or migrating SAKHI authentication to Supabase Auth `auth.uid()` remains a future architectural hardening option.

4. **ESLint Configuration Missing in `frontend/`**
   - Running `npm --prefix frontend run lint` invokes `next lint`, which currently prompts interactively because no `.eslintrc.json` / `eslint.config.*` file is committed in `frontend/`.
