# SAKHI – Supabase Security Remediation Summary

**Target Project:** SAKHI (`sakhi` / Supabase Project ID: `tpsolvvwzckdflbdaolu`)  
**Database Host:** `aws-0-ap-southeast-2.pooler.supabase.com`  
**Live Database Status:** **Unchanged by design** — SQL migrations have been prepared and verified offline without executing DDL/DML against production until explicit user approval.

---

## 1. Original Vulnerabilities Identified (Live Inspection)

Read-only inspection of `public` schema in project `tpsolvvwzckdflbdaolu` identified **11 SAKHI tables** (co-hosted alongside 18 tables belonging to a separate tailoring application):

### A. `rls_disabled_in_public` (8 Exposed SAKHI Tables)
Live simulation (`SET LOCAL ROLE anon` inside a rolled-back transaction) confirmed anonymous PostgREST queries could read SAKHI rows from tables without RLS enabled:

| Table | RLS Enabled | Existing Policies | Live Rows | `anon` Access Before Fix |
|---|---|---|---|---|
| `public.user_documents` | `false` | `0` | `231` | **Exposed** (JSONB pregnancy data, lab reports, chats, consent, ASHA & Sense docs) |
| `public.appointments` | `false` | `0` | `7` | **Exposed** |
| `public.medications` | `false` | `0` | `4` | **Exposed** |
| `public.cycle_logs` | `false` | `0` | `1` | **Exposed** |
| `public.password_resets` | `false` | `0` | `2` | **Exposed** (`token_hash`, `user_id`) |
| `public.triage_logs` | `false` | `0` | `0` | **Exposed** (unrestricted `anon`/`authenticated` grants) |
| `public.wellness_logs` | `false` | `0` | `0` | **Exposed** (unrestricted `anon`/`authenticated` grants) |
| `public.push_tokens` | `false` | `0` | `0` | **Exposed** (`token`, `user_id`) |

The remaining 3 SAKHI tables (`public.users` [24 rows], `public.user_health_profiles` [16 rows], `public.daily_health_logs` [53 rows]) had `relrowsecurity = true` with `0` policies (blocking `anon` reads by default-deny), but still held `GRANT ALL` privileges for `anon` and `authenticated`.

### B. `sensitive_columns_exposed`
- `public.password_resets.token_hash` and `public.push_tokens.token` were directly accessible to `anon` and `authenticated` via PostgREST because RLS was disabled and `GRANT ALL` privileges were present.
- `public.users.password_hash`, `public.users.email`, `public.users.phone_number`, and `public.user_documents.data` still had `GRANT ALL` privileges granted to `anon` and `authenticated`.
- All **17** populated `users.password_hash` records were verified to use `crypto.scrypt` (`scrypt:<salt>:<hex>`) hashing (**0 plaintext passwords**).

### C. Architecture-Specific Security Gaps
- SAKHI authenticates via **NextAuth.js** (web session cookies) and **30-day native Bearer JWTs** (Expo mobile app), connecting from Next.js server routes as the PostgreSQL `postgres` role (`BYPASSRLS`).
- `0` rows in `public.users.uuid` match Supabase `auth.users.id`, meaning naive `auth.uid()`-only RLS policies would fail if relied on for SAKHI users, while `postgres` (`BYPASSRLS`) requires strict application-tier ownership checks in every API handler.
- Application code inspection also found:
  - `frontend/lib/db.ts` only enabled RLS on 3 of 11 SAKHI tables.
  - `frontend/lib/store.ts` created `user_documents` without enabling RLS or revoking `anon`/`authenticated` grants, and lacked a defensive guard blocking non-`system:` callers from reserved system document kinds (`sense_accounts`, `asha_accounts`, `asha_actions`).
  - `frontend/lib/auth.ts`, `frontend/lib/sessionUser.ts`, and `frontend/lib/ashaAccess.ts` contained fallback secret strings that needed strict `NODE_ENV === 'production'` fail-closed guards.
  - Several API routes (`/api/cycle-logs`, `/api/triage`, `/api/export-data`, `/api/reset-data`) used case-sensitive `email = $1` instead of `LOWER(email) = LOWER($1)`, and `/api/profile`, `/api/cycle-logs`, `/api/triage`, `/api/predict/*` returned raw `details: err.message` in `500` responses.

---

## 2. Files Modified & Created

### SQL Migrations (Prepared, Not Yet Applied to Live DB)
- `supabase/migrations/202612110001_sakhi_rls_and_privilege_hardening.sql`
- `supabase/migrations/202612110002_sakhi_security_verification.sql`

### Backend & API Hardening
- `frontend/lib/db.ts` — Enables RLS, revokes `PUBLIC`/`anon`/`authenticated` privileges, and installs restrictive client-deny policies across all 11 SAKHI tables in `initDatabase()`; adds `sanitizeDbError()` to redact PostgreSQL connection URLs.
- `frontend/lib/store.ts` — Enables RLS & revokes `PUBLIC`/`anon`/`authenticated` on `user_documents` inside `ensureTable()`; enforces `assertAuthorizedDocAccess()` preventing non-`system:` access to `sense_accounts`, `asha_accounts`, `asha_actions`; guards `deleteAllDocs()` against non-user/non-guest owners.
- `frontend/lib/auth.ts` — Removes `SELECT *` in Google sign-in callback (excludes `password_hash`); disables hardcoded `NEXTAUTH_SECRET` fallback in production.
- `frontend/lib/sessionUser.ts` — Enforces fail-closed `NEXTAUTH_SECRET` check in production for both `issueNativeToken()` and `bearerUser()`.
- `frontend/lib/ashaAccess.ts` — Removes hardcoded `'sakhi-dev'` HMAC fallback when `NODE_ENV === 'production'`.
- `frontend/app/api/profile/route.ts` — Bounds-validates `age` (5–120) and `bmi` (10–80); sanitizes `500` error responses (no raw `details`).
- `frontend/app/api/cycle-logs/route.ts` — Uses `LOWER(email) = LOWER($1)`; scopes `UPDATE cycle_logs` by `AND user_id = $3`; sanitizes `500` responses.
- `frontend/app/api/triage/route.ts` — Uses `LOWER(email) = LOWER($1)`; sanitizes `500` responses.
- `frontend/app/api/export-data/route.ts` — Uses `LOWER(email) = LOWER($1)`; selects explicit non-sensitive user fields only.
- `frontend/app/api/reset-data/route.ts` — Uses `LOWER(email) = LOWER($1)`; wraps user row deletions in a DB transaction and also deletes `push_tokens` and `password_resets` owned by that `user_id`.
- `frontend/app/api/predict/{cycle,gdm,pcos,preeclampsia,thyroid}/route.ts` — Removes raw `details: error?.message` from `500` responses.

### Automated Security Tests & Documentation
- `frontend/tests/security-authorization.test.ts` — Tests registration, `scrypt` password storage, native login Bearer JWTs, hashed password resets, anonymous rejection, forged cookie neutralization, cross-user isolation, reserved system doc protection, DB error redaction, production secret fail-closed behavior, and SQL migration safety invariants.
- `SUPABASE_SECURITY_REMEDIATION.md`
- `DATABASE_MIGRATION_PLAN.md`
- `SECURITY_TEST_REPORT.md`
- `REMAINING_SECURITY_RISKS.md`
