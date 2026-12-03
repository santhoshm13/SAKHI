import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
import { getSessionUser } from '@/lib/sessionUser';
import { readDocsForAllOwners } from '@/lib/store';
import { dayNum } from '@/lib/cyclePhase';
import { isAdmin, parseAccount, readAccounts, writeAccounts } from '@/lib/senseAccess';

export const dynamic = 'force-dynamic';

async function admin() {
  const user = await getSessionUser();
  if (!user) return { res: NextResponse.json({ error: 'signin' }, { status: 401 }) };
  if (!isAdmin(user.email)) return { res: NextResponse.json({ error: 'forbidden' }, { status: 403 }) };
  return { user };
}

const DAY = 864e5;
const isoDay = (n: number) => new Date(n * DAY).toISOString();

/** Accounts and engagement only: counts and dates, never what a woman logged. */
export async function GET() {
  const a = await admin();
  if (a.res) return a.res;
  try {
    // shortcut: loads every owner's log arrays to count them; move counts into SQL past a few thousand users
    const owners = await readDocsForAllOwners(['her_profile', 'preg_profile', 'daily_logs', 'pregnancy_logs']);
    const pool = await getPool();
    const accounts = pool
      ? (await pool.query(`SELECT lower(email) AS email, COALESCE(full_name, name) AS name, auth_provider, created_at FROM users`)).rows
      : [];
    const byEmail = new Map<string, any>(accounts.map((u: any) => [u.email, u]));
    for (const o of owners) {
      const email = o.owner.startsWith('user:') ? o.owner.slice(5) : null;
      if (email && !byEmail.has(email)) byEmail.set(email, { email, name: null, auth_provider: null, created_at: null });
    }
    const docsOf = new Map(owners.map(o => [o.owner, o]));
    const users = [...byEmail.values()].map(u => {
      const o = docsOf.get(`user:${u.email}`);
      const logs = [...(o?.docs.daily_logs || []), ...(o?.docs.pregnancy_logs || [])];
      const lastLog = logs.reduce((m: number, l: any) => Math.max(m, dayNum(l?.log_date) || 0), 0);
      const last = [o?.updatedAt, lastLog ? isoDay(lastLog) : null].filter(Boolean).sort().pop() || null;
      return {
        email: u.email, name: u.name, provider: u.auth_provider, joined: u.created_at,
        lastActive: last, checkins: logs.length,
        her: Boolean(o?.docs.her_profile), mom: Boolean(o?.docs.preg_profile),
      };
    }).sort((x, y) => String(y.joined || '').localeCompare(String(x.joined || '')));
    return NextResponse.json({
      me: a.user.name || a.user.email,
      users,
      guests: owners.filter(o => o.owner.startsWith('guest:')).length,
      orgs: await readAccounts(),
      generatedAt: new Date().toISOString(),
    });
  } catch (err: any) {
    console.error('[admin] load failed:', err?.message);
    return NextResponse.json({ error: 'unavailable' }, { status: 503 });
  }
}

export async function POST(req: Request) {
  const a = await admin();
  if (a.res) return a.res;
  const account = parseAccount(await req.json().catch(() => null));
  if (typeof account === 'string') return NextResponse.json({ error: account }, { status: 400 });
  const list = (await readAccounts()).filter(x => x.email !== account.email);
  await writeAccounts([...list, account]);
  return NextResponse.json({ orgs: [...list, account] });
}

export async function DELETE(req: Request) {
  const a = await admin();
  if (a.res) return a.res;
  const email = (new URL(req.url).searchParams.get('email') || '').toLowerCase();
  const list = (await readAccounts()).filter(x => x.email !== email);
  await writeAccounts(list);
  return NextResponse.json({ orgs: list });
}
