import { beforeEach, describe, expect, it, vi } from 'vitest';
import fs from 'fs';
import path from 'path';

// ---------------------------------------------------------------------------
// Stateful in-memory PostgreSQL simulation enforcing user_id & owner_key
// isolation so tests verify real SQL ownership, registration, login, reset,
// profile, cycle logs, user documents, push tokens, and cross-user isolation.
// ---------------------------------------------------------------------------
interface UserRow {
  id: number;
  uuid: string;
  email: string;
  name: string | null;
  full_name: string | null;
  phone_number: string | null;
  image: string | null;
  password_hash: string | null;
  auth_provider: string;
  age: number | null;
  bmi: number | null;
  created_at: Date;
  updated_at: Date;
}

const mem = {
  users: [] as UserRow[],
  user_documents: [] as { owner_key: string; user_id: number | null; kind: string; data: any; updated_at: Date }[],
  cycle_logs: [] as any[],
  triage_logs: [] as any[],
  appointments: [] as any[],
  medications: [] as any[],
  user_health_profiles: [] as any[],
  daily_health_logs: [] as any[],
  wellness_logs: [] as any[],
  password_resets: [] as { token_hash: string; user_id: number; expires_at: Date; attempts: number; used_at: Date | null }[],
  push_tokens: [] as { token: string; user_id: number; platform: string | null; updated_at: Date }[],
  seq: { users: 1, cycle_logs: 1, triage_logs: 1, appointments: 1, medications: 1 },
  currentSession: null as { email: string; name: string | null } | null,
  currentCookies: new Map<string, string>(),
  currentHeaders: new Map<string, string>(),
  forceDbError: false,
};

function resetMem() {
  mem.users = [];
  mem.user_documents = [];
  mem.cycle_logs = [];
  mem.triage_logs = [];
  mem.appointments = [];
  mem.medications = [];
  mem.user_health_profiles = [];
  mem.daily_health_logs = [];
  mem.wellness_logs = [];
  mem.password_resets = [];
  mem.push_tokens = [];
  mem.seq = { users: 1, cycle_logs: 1, triage_logs: 1, appointments: 1, medications: 1 };
  mem.currentSession = null;
  mem.currentCookies = new Map();
  mem.currentHeaders = new Map();
  mem.forceDbError = false;
}

async function runSql(text: string, params: any[] = []): Promise<{ rows: any[] }> {
  if (mem.forceDbError) {
    throw new Error('connect ECONNREFUSED postgresql://postgres:supersecret@aws-0-ap-southeast-2.pooler.supabase.com:6543/postgres');
  }
  const sql = text.replace(/\s+/g, ' ').trim();
  const low = sql.toLowerCase();

  if (low === 'begin' || low === 'commit' || low === 'rollback') return { rows: [] };
  if (low.includes('create table if not exists user_documents')) return { rows: [] };

  // USERS
  if (low.startsWith('insert into users')) {
    const email = String(params[0]).toLowerCase();
    const row: UserRow = {
      id: mem.seq.users++,
      uuid: `00000000-0000-4000-8000-${String(mem.seq.users).padStart(12, '0')}`,
      email,
      name: params[1] ?? null,
      full_name: params[1] ?? null,
      phone_number: params[2] ?? null,
      image: null,
      password_hash: params[3] ?? null,
      auth_provider: 'credentials',
      age: null,
      bmi: null,
      created_at: new Date(),
      updated_at: new Date(),
    };
    mem.users.push(row);
    return { rows: [row] };
  }
  if (low.includes('from users where lower(email)')) {
    const email = String(params[0] || '').toLowerCase();
    const u = mem.users.find((x) => x.email.toLowerCase() === email);
    if (!u) return { rows: [] };
    if (low.startsWith('select id from users')) return { rows: [{ id: u.id }] };
    if (low.includes('select id, uuid, name, full_name from users')) {
      return { rows: [{ id: u.id, uuid: u.uuid, name: u.name, full_name: u.full_name }] };
    }
    if (low.includes('password_hash')) return { rows: [{ ...u }] };
    // Safe projection excluding password_hash
    const { password_hash: _omit, ...safe } = u;
    return { rows: [safe] };
  }
  if (low.startsWith('update users set age =')) {
    const email = String(params[5] || '').toLowerCase();
    const u = mem.users.find((x) => x.email.toLowerCase() === email);
    if (!u) return { rows: [] };
    if (params[0] !== null) u.age = params[0];
    if (params[1] !== null) u.bmi = params[1];
    if (params[2] !== null) u.name = params[2];
    if (params[3] !== null) u.full_name = params[3];
    if (params[4] !== null) u.phone_number = params[4];
    u.updated_at = new Date();
    const { password_hash: _omit, ...safe } = u;
    return { rows: [safe] };
  }
  if (low.startsWith('update users set password_hash =')) {
    const u = mem.users.find((x) => x.id === params[1]);
    if (u) u.password_hash = params[0];
    return { rows: [] };
  }

  // PASSWORD RESETS
  if (low.startsWith('delete from password_resets where user_id')) {
    mem.password_resets = mem.password_resets.filter((r) => r.user_id !== params[0]);
    return { rows: [] };
  }
  if (low.startsWith('insert into password_resets')) {
    mem.password_resets.push({
      token_hash: params[0],
      user_id: params[1],
      expires_at: new Date(Date.now() + 15 * 60_000),
      attempts: 0,
      used_at: null,
    });
    return { rows: [] };
  }
  if (low.includes('from password_resets pr join users u')) {
    const email = String(params[0] || '').toLowerCase();
    const u = mem.users.find((x) => x.email.toLowerCase() === email);
    if (!u) return { rows: [] };
    const r = mem.password_resets.find((p) => p.user_id === u.id && !p.used_at && p.expires_at.getTime() > Date.now());
    return { rows: r ? [r] : [] };
  }
  if (low.startsWith('update password_resets set attempts')) {
    const r = mem.password_resets.find((p) => p.token_hash === params[0]);
    if (r) r.attempts += 1;
    return { rows: [] };
  }
  if (low.startsWith('update password_resets set used_at')) {
    const r = mem.password_resets.find((p) => p.token_hash === params[0]);
    if (r) r.used_at = new Date();
    return { rows: [] };
  }

  // USER DOCUMENTS
  if (low.startsWith('select data from user_documents')) {
    const [ownerKey, userId, kind] = params;
    const hit = mem.user_documents
      .filter((d) => (d.owner_key === ownerKey || (d.user_id !== null && d.user_id === userId)) && d.kind === kind)
      .sort((a, b) => b.updated_at.getTime() - a.updated_at.getTime())[0];
    return { rows: hit ? [{ data: hit.data }] : [] };
  }
  if (low.startsWith('insert into user_documents')) {
    const [ownerKey, userId, kind, jsonStr] = params;
    const data = JSON.parse(jsonStr);
    const idx = mem.user_documents.findIndex((d) => d.owner_key === ownerKey && d.kind === kind);
    if (idx >= 0) {
      mem.user_documents[idx] = { owner_key: ownerKey, user_id: userId ?? mem.user_documents[idx].user_id, kind, data, updated_at: new Date() };
    } else {
      mem.user_documents.push({ owner_key: ownerKey, user_id: userId, kind, data, updated_at: new Date() });
    }
    return { rows: [] };
  }
  if (low.startsWith('delete from user_documents where owner_key = $1 or user_id = $2')) {
    mem.user_documents = mem.user_documents.filter((d) => d.owner_key !== params[0] && d.user_id !== params[1]);
    return { rows: [] };
  }
  if (low.startsWith('delete from user_documents where owner_key = $1')) {
    mem.user_documents = mem.user_documents.filter((d) => d.owner_key !== params[0]);
    return { rows: [] };
  }

  // CYCLE LOGS
  if (low.startsWith('select * from cycle_logs where user_id')) {
    return { rows: mem.cycle_logs.filter((l) => l.user_id === params[0]) };
  }
  if (low.includes('from cycle_logs where user_id = $1 and start_date')) {
    return { rows: [] };
  }
  if (low.startsWith('insert into cycle_logs')) {
    const row = { id: mem.seq.cycle_logs++, user_id: params[0], start_date: params[1], end_date: params[2], flow_intensity: params[5] };
    mem.cycle_logs.push(row);
    return { rows: [row] };
  }

  // TRIAGE LOGS
  if (low.startsWith('select * from triage_logs where user_id')) {
    return { rows: mem.triage_logs.filter((l) => l.user_id === params[0]) };
  }
  if (low.startsWith('insert into triage_logs')) {
    const row = { id: mem.seq.triage_logs++, user_id: params[0], urgency: params[1], reasons: params[2] };
    mem.triage_logs.push(row);
    return { rows: [row] };
  }

  // PUSH TOKENS
  if (low.startsWith('insert into push_tokens')) {
    const [token, userId, platform] = params;
    mem.push_tokens = mem.push_tokens.filter((t) => t.token !== token);
    mem.push_tokens.push({ token, user_id: userId, platform, updated_at: new Date() });
    return { rows: [] };
  }
  if (low.startsWith('delete from push_tokens where token = $1 and user_id = $2')) {
    mem.push_tokens = mem.push_tokens.filter((t) => !(t.token === params[0] && t.user_id === params[1]));
    return { rows: [] };
  }
  if (low.startsWith('delete from push_tokens where user_id = $1')) {
    mem.push_tokens = mem.push_tokens.filter((t) => t.user_id !== params[0]);
    return { rows: [] };
  }

  // APPOINTMENTS / MEDICATIONS / RELATIONAL CLEANUP
  if (low.startsWith('delete from appointments where user_id')) {
    mem.appointments = mem.appointments.filter((a) => a.user_id !== params[0]);
    return { rows: [] };
  }
  if (low.startsWith('insert into appointments')) {
    mem.appointments.push({ id: mem.seq.appointments++, user_id: params[0], title: params[1], appointment_date: params[2], completed: params[3] });
    return { rows: [] };
  }
  if (low.startsWith('delete from medications where user_id')) {
    mem.medications = mem.medications.filter((m) => m.user_id !== params[0]);
    return { rows: [] };
  }
  if (low.startsWith('insert into medications')) {
    mem.medications.push({ id: mem.seq.medications++, user_id: params[0], name: params[1], dosage: params[2] });
    return { rows: [] };
  }
  if (low.startsWith('delete from daily_health_logs where user_id')) {
    mem.daily_health_logs = mem.daily_health_logs.filter((d) => d.user_id !== params[0]);
    return { rows: [] };
  }
  if (low.startsWith('delete from user_health_profiles where user_id')) {
    mem.user_health_profiles = mem.user_health_profiles.filter((d) => d.user_id !== params[0]);
    return { rows: [] };
  }
  if (low.startsWith('delete from wellness_logs where user_id')) {
    mem.wellness_logs = mem.wellness_logs.filter((d) => d.user_id !== params[0]);
    return { rows: [] };
  }

  return { rows: [] };
}

const mockPool = {
  query: (text: string, params?: any[]) => runSql(text, params),
  connect: async () => ({
    query: (text: string, params?: any[]) => runSql(text, params),
    release: () => {},
  }),
};

vi.mock('@/lib/db', () => ({
  getPool: async () => mockPool,
  query: (text: string, params?: any[]) => runSql(text, params),
  dbConfigured: () => true,
  dbAvailable: () => true,
  isConnectionError: () => false,
  markDbUnavailable: () => {},
  sanitizeDbError: (err: any) => String(err?.message || '').replace(/postgres(?:ql)?:\/\/[^\s'"]+/gi, '[redacted-db-url]'),
}));

vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (name: string) => (mem.currentCookies.has(name) ? { name, value: mem.currentCookies.get(name)! } : undefined),
    set: (name: string, val: string) => { mem.currentCookies.set(name, val); },
    delete: (name: string) => { mem.currentCookies.delete(name); },
    getAll: () => [...mem.currentCookies.entries()].map(([name, value]) => ({ name, value })),
  }),
  headers: async () => ({
    get: (name: string) => mem.currentHeaders.get(name.toLowerCase()) ?? null,
  }),
}));

vi.mock('next-auth/next', () => ({
  getServerSession: async () => (mem.currentSession ? { user: mem.currentSession } : null),
}));

import { GET as profileGET, POST as profilePOST } from '@/app/api/profile/route';
import { GET as cycleLogsGET, POST as cycleLogsPOST } from '@/app/api/cycle-logs/route';
import { POST as triagePOST } from '@/app/api/triage/route';
import { POST as pushTokenPOST, DELETE as pushTokenDELETE } from '@/app/api/push-token/route';
import { POST as registerPOST } from '@/app/api/auth/register/route';
import { POST as nativeLoginPOST } from '@/app/api/auth/native/login/route';
import { POST as resetRequestPOST } from '@/app/api/auth/password-reset/request/route';
import { POST as resetConfirmPOST } from '@/app/api/auth/password-reset/confirm/route';
import { GET as userDocGET, PUT as userDocPUT } from '@/app/api/user-doc/[kind]/route';
import { GET as exportGET } from '@/app/api/export-data/route';
import { POST as resetDataPOST } from '@/app/api/reset-data/route';
import { GET as ashaLinkGET } from '@/app/api/asha/link/route';
import { GET as senseGET } from '@/app/api/sense/route';
import { GET as adminGET } from '@/app/api/admin/route';
import { getOwner, readDoc, writeDoc, deleteAllDocs } from '@/lib/store';
import { getSessionUser, issueNativeToken } from '@/lib/sessionUser';
import { isAdmin } from '@/lib/senseAccess';

describe('SAKHI database & API authorization hardening', () => {
  beforeEach(() => {
    resetMem();
    process.env.SAKHI_DISABLE_FILE_STORE = '1';
    process.env.NEXTAUTH_SECRET = 'test_secret_at_least_32_bytes_long_12345';
  });

  it('prepares non-destructive Supabase migration locking down all 11 SAKHI tables without touching tailoring tables', () => {
    const sqlPath = path.resolve(__dirname, '../../supabase/migrations/202612110001_sakhi_rls_and_privilege_hardening.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    const sakhiTables = [
      'users', 'user_documents', 'user_health_profiles', 'daily_health_logs',
      'appointments', 'medications', 'cycle_logs', 'triage_logs',
      'wellness_logs', 'password_resets', 'push_tokens',
    ];
    for (const tbl of sakhiTables) {
      expect(sql).toMatch(new RegExp(`public\\.${tbl}\\s+ENABLE ROW LEVEL SECURITY`, 'i'));
    }

    // Must revoke privileges from PUBLIC, anon, and authenticated
    expect(sql).toMatch(/REVOKE ALL PRIVILEGES ON TABLE[\s\S]*FROM PUBLIC,\s*anon,\s*authenticated/i);

    // Must NOT contain overly permissive USING (true) or WITH CHECK (true)
    const sqlNoComments = sql.replace(/--.*$/gm, '');
    expect(sqlNoComments).not.toMatch(/USING\s*\(\s*true\s*\)/i);
    expect(sqlNoComments).not.toMatch(/WITH CHECK\s*\(\s*true\s*\)/i);

    // Must NOT be destructive
    expect(sql).not.toMatch(/DROP TABLE|DROP COLUMN|TRUNCATE|DELETE FROM/i);

    // Must NOT alter co-hosted tailoring tables
    for (const tailoringTable of ['tailor_profiles', 'tailor_applications', 'orders', 'addresses', 'stitching_jobs']) {
      expect(sql).not.toContain(tailoringTable);
    }
  });

  it('registers users with scrypt password hashing, rejects wrong passwords, and issues mobile Bearer JWT', async () => {
    const regReq = new Request('http://localhost/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '10.0.0.1' },
      body: JSON.stringify({ name: 'Ananya Rao', email: 'ananya@example.com', password: 'StrongPassword#2026' }),
    });
    const regRes = await registerPOST(regReq);
    expect(regRes.status).toBe(201);
    const regBody = await regRes.json();
    expect(regBody.ok).toBe(true);
    expect(regBody.user.passwordHash).toBeUndefined();
    expect(regBody.user.password_hash).toBeUndefined();

    // Stored hash must be scrypt, never plaintext
    expect(mem.users[0].password_hash).toMatch(/^scrypt:[a-f0-9]+:[a-f0-9]+$/);
    expect(mem.users[0].password_hash).not.toContain('StrongPassword#2026');

    // Wrong password rejected with 401
    const badLogin = await nativeLoginPOST(new Request('http://localhost/api/auth/native/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '10.0.0.2' },
      body: JSON.stringify({ email: 'ananya@example.com', password: 'WrongPassword123' }),
    }));
    expect(badLogin.status).toBe(401);

    // Valid native login returns Bearer token accepted by getSessionUser()
    const okLogin = await nativeLoginPOST(new Request('http://localhost/api/auth/native/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '10.0.0.3' },
      body: JSON.stringify({ email: 'ananya@example.com', password: 'StrongPassword#2026' }),
    }));
    expect(okLogin.status).toBe(200);
    const loginBody = await okLogin.json();
    expect(loginBody.token).toBeTruthy();

    mem.currentHeaders.set('authorization', `Bearer ${loginBody.token}`);
    const bearerUser = await getSessionUser();
    expect(bearerUser?.email).toBe('ananya@example.com');
  });

  it('stores password reset codes hashed and enforces attempt/code verification', async () => {
    await registerPOST(new Request('http://localhost/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '10.0.1.1' },
      body: JSON.stringify({ name: 'Meera Nair', email: 'meera@example.com', password: 'InitialPassword#1' }),
    }));

    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    const reqRes = await resetRequestPOST(new Request('http://localhost/api/auth/password-reset/request', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '10.0.1.2' },
      body: JSON.stringify({ email: 'meera@example.com' }),
    }));
    expect(reqRes.status).toBe(200);
    expect(mem.password_resets).toHaveLength(1);
    const logMsg = String(logSpy.mock.calls.find((c) => String(c[0]).includes('password-reset'))?.[0] || '');
    const code = logMsg.match(/(\d{6})/)?.[1];
    logSpy.mockRestore();

    expect(code).toBeTruthy();
    expect(mem.password_resets[0].token_hash).toMatch(/^[a-f0-9]{64}$/);
    expect(mem.password_resets[0].token_hash).not.toBe(code);

    // Wrong code fails and increments attempts
    const badConfirm = await resetConfirmPOST(new Request('http://localhost/api/auth/password-reset/confirm', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '10.0.1.3' },
      body: JSON.stringify({ email: 'meera@example.com', code: '000000', password: 'NewPassword#2026' }),
    }));
    expect(badConfirm.status).toBe(400);
    expect(mem.password_resets[0].attempts).toBe(1);

    // Correct code resets password and consumes token
    const okConfirm = await resetConfirmPOST(new Request('http://localhost/api/auth/password-reset/confirm', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '10.0.1.4' },
      body: JSON.stringify({ email: 'meera@example.com', code, password: 'NewPassword#2026' }),
    }));
    expect(okConfirm.status).toBe(200);
    expect(mem.password_resets[0].used_at).not.toBeNull();
  });

  it('rejects anonymous callers on protected endpoints and neutralizes forged guest cookies', async () => {
    mem.currentSession = null;
    mem.currentCookies.set('sakhi_guest_id', 'user:victim@example.com');

    const guestOwner = await getOwner();
    expect(guestOwner.isGuest).toBe(true);
    expect(guestOwner.key.startsWith('guest:')).toBe(true);
    expect(guestOwner.key).not.toContain('victim@example.com');

    expect((await profileGET()).status).toBe(401);
    expect((await cycleLogsGET()).status).toBe(401);
    expect((await triagePOST(new Request('http://localhost/api/triage', { method: 'POST', body: '{}' }))).status).toBe(401);
    expect((await pushTokenPOST(new Request('http://localhost/api/push-token', { method: 'POST', body: '{}' }))).status).toBe(401);
    expect((await ashaLinkGET()).status).toBe(401);
    expect((await senseGET(new Request('http://localhost/api/sense?source=live'))).status).toBe(401);
    expect((await adminGET()).status).toBe(404);
  });

  it('enforces strict cross-user isolation between User A and User B across all operations', async () => {
    await registerPOST(new Request('http://localhost/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '10.0.2.1' },
      body: JSON.stringify({ name: 'User Alpha', email: 'alpha@example.com', password: 'AlphaPassword#1' }),
    }));
    await registerPOST(new Request('http://localhost/api/auth/register', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': '10.0.2.2' },
      body: JSON.stringify({ name: 'User Beta', email: 'beta@example.com', password: 'BetaPassword#1' }),
    }));

    // Act as User A
    mem.currentSession = { email: 'alpha@example.com', name: 'User Alpha' };
    await profilePOST(new Request('http://localhost/api/profile', {
      method: 'POST',
      body: JSON.stringify({ age: 27, bmi: 22.5, phoneNumber: '+919999900001' }),
    }));
    await cycleLogsPOST(new Request('http://localhost/api/cycle-logs', {
      method: 'POST',
      body: JSON.stringify({ startDate: '2026-11-01', endDate: '2026-11-05', flowIntensity: 'heavy' }),
    }));
    await userDocPUT(
      new Request('http://localhost/api/user-doc/tablets', {
        method: 'PUT',
        body: JSON.stringify({ doc: { list: [{ id: 'ifa', name: 'Iron + Folic Acid' }] } }),
      }),
      { params: Promise.resolve({ kind: 'tablets' }) }
    );
    await pushTokenPOST(new Request('http://localhost/api/push-token', {
      method: 'POST',
      body: JSON.stringify({ token: 'ExponentPushToken[alpha_device_123]', platform: 'android' }),
    }));

    // Switch to User B (attempting to spoof userId / email or access User A's records)
    mem.currentSession = { email: 'beta@example.com', name: 'User Beta' };

    const betaProfile = await (await profileGET()).json();
    expect(betaProfile.email).toBe('beta@example.com');
    expect(betaProfile.phone_number).toBeNull();
    expect(betaProfile.password_hash).toBeUndefined();

    const betaCycles = await (await cycleLogsGET()).json();
    expect(betaCycles).toEqual([]);

    const betaTablets = await (await userDocGET(
      new Request('http://localhost/api/user-doc/tablets'),
      { params: Promise.resolve({ kind: 'tablets' }) }
    )).json();
    expect(betaTablets.doc).toBeNull();

    // User B exporting data must not include User A's docs or password_hash
    const betaExport = await (await exportGET()).json();
    expect(betaExport.account.email).toBe('beta@example.com');
    expect(betaExport.account.password_hash).toBeUndefined();
    expect(betaExport.cycleLogs).toEqual([]);
    expect(betaExport.documents.tablets).toBeNull();

    // User B deleting push token or calling reset-data must NOT touch User A's rows
    await pushTokenDELETE(new Request('http://localhost/api/push-token', {
      method: 'DELETE',
      body: JSON.stringify({ token: 'ExponentPushToken[alpha_device_123]' }),
    }));
    await resetDataPOST();
    expect(mem.push_tokens).toHaveLength(1);
    expect(mem.cycle_logs).toHaveLength(1);

    // Switch back to User A and confirm all of User A's data is intact
    mem.currentSession = { email: 'alpha@example.com', name: 'User Alpha' };
    const alphaCycles = await (await cycleLogsGET()).json();
    expect(alphaCycles).toHaveLength(1);
    const alphaTablets = await (await userDocGET(
      new Request('http://localhost/api/user-doc/tablets'),
      { params: Promise.resolve({ kind: 'tablets' }) }
    )).json();
    expect(alphaTablets.doc.list[0].name).toBe('Iron + Folic Acid');
  });

  it('blocks non-system owners from reserved system documents and blocks system bulk deletion', async () => {
    mem.currentSession = { email: 'alpha@example.com', name: 'User Alpha' };
    const owner = await getOwner();
    await expect(readDoc('sense_accounts', [], owner)).rejects.toThrow(/Forbidden/i);
    await expect(writeDoc('asha_accounts', [], owner)).rejects.toThrow(/Forbidden/i);
    await expect(deleteAllDocs({ key: 'system:sense', cookieId: 'sys', email: null, name: null, isGuest: false })).rejects.toThrow(/Refusing/i);

    const badKind = await userDocGET(
      new Request('http://localhost/api/user-doc/sense_accounts'),
      { params: Promise.resolve({ kind: 'sense_accounts' }) }
    );
    expect(badKind.status).toBe(404);
  });

  it('never leaks raw database errors or accepts production secret fallbacks', async () => {
    mem.users.push({
      id: 1, uuid: 'u1', email: 'alpha@example.com', name: 'Alpha', full_name: 'Alpha',
      phone_number: null, image: null, password_hash: 'scrypt:1:2', auth_provider: 'credentials',
      age: null, bmi: null, created_at: new Date(), updated_at: new Date(),
    });
    mem.currentSession = { email: 'alpha@example.com', name: 'Alpha' };
    mem.forceDbError = true;

    const pRes = await profileGET();
    expect(pRes.status).toBe(500);
    const pJson = await pRes.json();
    expect(pJson.details).toBeUndefined();
    expect(JSON.stringify(pJson)).not.toContain('supabase.com');
    expect(JSON.stringify(pJson)).not.toContain('supersecret');

    const cRes = await cycleLogsGET();
    expect(cRes.status).toBe(500);
    expect((await cRes.json()).details).toBeUndefined();

    // Production fallback check
    expect(isAdmin('anyone@example.com', { NODE_ENV: 'production' } as any)).toBe(false);
    const prevEnv = process.env.NODE_ENV;
    const prevSec = process.env.NEXTAUTH_SECRET;
    process.env.NODE_ENV = 'production';
    delete process.env.NEXTAUTH_SECRET;
    try {
      await expect(issueNativeToken({ id: '1', email: 'a@b.com', name: 'A' })).rejects.toThrow(/NEXTAUTH_SECRET/i);
    } finally {
      process.env.NODE_ENV = prevEnv;
      process.env.NEXTAUTH_SECRET = prevSec;
    }
  });
});
