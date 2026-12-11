/**
 * Storage and access for ASHA workers. Organisation staff add their ASHAs;
 * each ASHA signs in with her normal SAKHI login and sees only the women who
 * joined with her code.
 */
import { createHmac, randomBytes } from 'crypto';
import { getSessionUser } from './sessionUser';
import { readDoc, writeDoc, type Owner } from './store';
import { randomCode, type AshaAccount, type DoneLog } from './asha';

const system = (key: string): Owner => ({ key, cookieId: key.replace(/[^a-z0-9]/gi, '-'), email: null, name: null, isGuest: false });
const ACCOUNTS = system('system:asha');

export const readAshas = () => readDoc<AshaAccount[]>('asha_accounts', [], ACCOUNTS);
export const writeAshas = (list: AshaAccount[]) => writeDoc('asha_accounts', list, ACCOUNTS);

export const readDone = (code: string) => readDoc<DoneLog>('asha_actions', {}, system(`system:asha:${code}`));
export const writeDone = (code: string, log: DoneLog) => writeDoc('asha_actions', log, system(`system:asha:${code}`));

export async function newCode(taken: AshaAccount[]): Promise<string> {
  for (;;) {
    const code = randomCode(n => randomBytes(n));
    if (!taken.some(a => a.code === code)) return code;
  }
}

/** A stable id for a woman that never reveals her email to the ASHA's browser. */
export function womanId(ownerKey: string): string {
  const secret = process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET || (process.env.NODE_ENV === 'production' ? '' : 'sakhi-dev');
  if (!secret) throw new Error('NEXTAUTH_SECRET is required in production');
  return createHmac('sha256', secret).update(ownerKey).digest('base64url').slice(0, 12);
}

/** The signed-in ASHA, or the status to send. */
export async function ashaAccess(): Promise<{ asha: AshaAccount } | { status: 401 | 403 }> {
  const user = await getSessionUser();
  if (!user) return { status: 401 };
  const asha = (await readAshas()).find(a => a.email === user.email.toLowerCase());
  return asha ? { asha } : { status: 403 };
}
