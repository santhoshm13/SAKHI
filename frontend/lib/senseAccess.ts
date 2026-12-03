/**
 * Who may open SAKHI Sense and the master admin panel.
 *
 * Organisation staff sign in with their normal SAKHI login. The master admin
 * (emails in SAKHI_ADMIN_EMAILS) adds each staff email to an organisation;
 * only those emails can see live totals. Nobody gets a key to share.
 */
import { getSessionUser } from './sessionUser';
import { readDoc, writeDoc, type Owner } from './store';
import { readAshas } from './ashaAccess';

export interface SenseAccount { email: string; org: string; area: string; createdAt: string }
export interface SenseViewer { email: string; org: string; area: string; role: 'administrator' | 'programCoordinator' }

const SYSTEM: Owner = { key: 'system:sense', cookieId: 'system-sense', email: null, name: null, isGuest: false };

const adminList = (env: NodeJS.ProcessEnv) => (env.SAKHI_ADMIN_EMAILS || '').split(',').map(e => e.trim().toLowerCase()).filter(Boolean);

export function isAdmin(email: string, env = process.env): boolean {
  const list = adminList(env);
  // Local development without the list: any signed-in user is admin
  if (!list.length) return env.NODE_ENV !== 'production';
  return list.includes(email.trim().toLowerCase());
}

/** Where a staff login lands after sign-in: the admin panel, Sense, the ASHA list, or null for women's accounts. */
export async function staffHome(email: string, env = process.env): Promise<'/admin' | '/sense' | '/asha' | null> {
  const e = email.trim().toLowerCase();
  // Only listed admins: the development "everyone is admin" fallback must not move women's accounts
  if (adminList(env).includes(e)) return '/admin';
  if ((await readAccounts()).some(a => a.email === e)) return '/sense';
  return (await readAshas()).some(a => a.email === e) ? '/asha' : null;
}

export const readAccounts = () => readDoc<SenseAccount[]>('sense_accounts', [], SYSTEM);
export const writeAccounts = (list: SenseAccount[]) => writeDoc('sense_accounts', list, SYSTEM);

/** A new organisation login from the admin form, or an error message. */
export function parseAccount(body: any): SenseAccount | string {
  const email = String(body?.email || '').trim().toLowerCase();
  const org = String(body?.org || '').trim();
  const area = String(body?.area || '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return 'Enter a valid email address.';
  if (org.length < 2 || org.length > 100) return 'Organisation name must be 2 to 100 characters.';
  if (area.length < 2 || area.length > 100) return 'Area must be 2 to 100 characters.';
  return { email, org, area, createdAt: new Date().toISOString() };
}

/** The signed-in viewer of live Sense totals: 401 when signed out, 403 when not added by the admin. */
export async function senseAccess(): Promise<{ viewer: SenseViewer } | { status: 401 | 403 }> {
  const user = await getSessionUser();
  if (!user) return { status: 401 };
  const email = user.email.toLowerCase();
  if (isAdmin(email)) return { viewer: { email, org: 'SAKHI team', area: 'All SAKHI users', role: 'administrator' } };
  const account = (await readAccounts()).find(a => a.email === email);
  if (!account) return { status: 403 };
  return { viewer: { email, org: account.org, area: account.area, role: 'programCoordinator' } };
}
