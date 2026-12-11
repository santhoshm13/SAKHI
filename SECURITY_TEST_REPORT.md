# SAKHI – Security Verification & Test Report

**Date:** 2026-12-11  
**Scope:** Static typecheck, Vitest authorization & isolation test suite (against in-memory PostgreSQL ownership simulation), and Next.js production build verification.  
**Note:** Live Supabase database modifications were **not** executed (`DATABASE_MIGRATION_PLAN.md`), so live Supabase Security Advisor re-check remains pending until migration approval/execution.

---

## 1. Automated Verification Results

| Check | Command | Outcome | Coverage / Details |
|---|---|---|---|
| TypeScript Check | `npx --prefix frontend tsc -p frontend/tsconfig.json --noEmit` | **Passed** (`0` errors) | Full `frontend/` project |
| Vitest Security & Existing Suite | `cd frontend && npx vitest run` | **14 test files passed, 1 skipped** (`101 passed, 3 skipped / 104 total`) | Existing 13 active domain suites (94 tests passed; `cycle-forecast-real.test.ts` skipped 3 dataset tests when optional fixture missing) + new `tests/security-authorization.test.ts` (**7/7 tests passed**) |
| ESLint (`next lint`) | `npm --prefix frontend run lint` | **Not runnable non-interactively** | `frontend/` lacks an ESLint config file so `next lint` prompts for initial setup |

---

## 2. Security & Authorization Tests Executed (`frontend/tests/security-authorization.test.ts`)

All **7** targeted security tests passed against real route handlers (`register`, `native/login`, `password-reset/request`, `password-reset/confirm`, `profile`, `cycle-logs`, `triage`, `push-token`, `user-doc/[kind]`, `export-data`, `reset-data`, `asha/link`, `sense`, `admin`) and `store.ts` / `sessionUser.ts` / `senseAccess.ts`:

1. **Migration Safety & Completeness Check:** Verified `202612110001_sakhi_rls_and_privilege_hardening.sql` enables RLS on all 11 SAKHI tables, revokes `PUBLIC`/`anon`/`authenticated` privileges, contains zero `USING (true)` or `WITH CHECK (true)` policies, contains zero destructive DDL/DML, and leaves all tailoring tables untouched.
2. **Registration, Password Storage & Mobile Bearer Auth:** Verified `/api/auth/register` stores `scrypt:<salt>:<hex>` (no plaintext), omits `passwordHash`/`password_hash` from HTTP responses, `/api/auth/native/login` rejects wrong passwords with `401`, and valid login issues a 30-day mobile Bearer token validated by `getSessionUser()`.
3. **Password Reset Integrity:** Verified `/api/auth/password-reset/request` stores SHA-256 `token_hash` (not the 6-digit code), wrong codes fail (`400`) and increment `attempts`, and valid codes update `password_hash` and mark `used_at`.
4. **Anonymous Rejection & Forged Cookie Defense:** Verified unauthenticated callers receive `401` on `/api/profile`, `/api/cycle-logs`, `/api/triage`, `/api/push-token`, `/api/asha/link`, `/api/sense?source=live`, and `404` on `/api/admin`; verified forged `sakhi_guest_id=user:victim@example.com` cookies are rejected and replaced by an isolated `guest:<uuid>`.
5. **Cross-User Isolation (User A vs User B):** Verified User A's profile (`phone_number`), `cycle_logs`, `user_documents` (`tablets`), and `push_tokens` are invisible to User B across `/api/profile`, `/api/cycle-logs`, `/api/user-doc/[kind]`, and `/api/export-data`; verified User B's `DELETE /api/push-token` and `POST /api/reset-data` cannot delete User A's records.
6. **Reserved System Document Guard:** Verified non-`system:` owners are blocked from `sense_accounts`, `asha_accounts`, and `asha_actions` via both `readDoc`/`writeDoc` and `/api/user-doc/[kind]` (`404`), and `deleteAllDocs` refuses non-user/non-guest owners.
7. **DB Error Redaction & Production Fail-Closed Secrets:** Verified database connection errors containing credentials/hostnames never appear in `500` API responses (`details` omitted), `isAdmin()` fails closed in production without `SAKHI_ADMIN_EMAILS`, and `issueNativeToken()` fails closed in production without `NEXTAUTH_SECRET`.

---

## 3. Live Supabase Pre-Migration Verification (Read-Only)

- Live `SET LOCAL ROLE anon` test prior to migration confirmed `anon` could read exposed tables (`user_documents`, `appointments`, `medications`, `cycle_logs`, `password_resets`), while `users`, `user_health_profiles`, `daily_health_logs` returned `0` rows due to existing RLS.
- Password format check on live `public.users` confirmed **17/17** accounts with passwords use `scrypt` hashes (`0` plaintext).
- Post-migration live verification has **not yet run** because migrations await user approval.
