/**
 * ASHA follow-up: a woman joins her ASHA worker with a code, can let her see
 * her name, and can ask her for pads. The ASHA gets a "Today" list built from
 * the same snapshot SAKHI Sense uses. Pure functions only; the API routes do
 * the storage and the access checks.
 */
import type { WomanSnapshot } from './sense';

/** Pads in one Menstrual Hygiene Scheme pack. */
export const PACK_SIZE = 6;
/** Days without a check-in before she shows as "quiet". */
export const QUIET_DAYS = 14;
/** Codes avoid look-alike characters (0/O, 1/I/L). */
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const CODE_LENGTH = 6;

export interface AshaAccount { email: string; name: string; org: string; village: string; code: string; createdAt: string }

export interface PadRequest { id: string; at: string }
/** Her own link to an ASHA, stored in her documents. */
export interface AshaLink { code: string; shareName: boolean; joinedAt: string; requests: PadRequest[] }

export type Reason = 'request' | 'pads' | 'hb' | 'quiet';
export const REASONS: Reason[] = ['request', 'pads', 'hb', 'quiet'];
/** What the ASHA marked done, by item id. Stored per ASHA. */
export type DoneLog = Record<string, { at: string; reason: Reason; packs?: number }>;

/** After "done", an item stays hidden this many days (a pad request is closed for good). */
const HIDE_DAYS: Record<Reason, number> = { request: Infinity, pads: 14, hb: 30, quiet: 14 };
const DAY = 864e5;

export interface TodayItem { id: string; reason: Reason; name: string | null; packs?: number; quietDays?: number }
export interface TodayView {
  /** women linked to this ASHA */
  women: number;
  items: TodayItem[];
  /** follow-ups for women who keep their name private: counts only */
  privateCounts: Record<Reason, number>;
  carry: { packs: number; hbSlips: number };
  month: { visits: number; packs: number; hb: number };
}

export interface LinkedWoman { wid: string; name: string | null; link: AshaLink; snap: WomanSnapshot }

export function randomCode(random: (n: number) => Uint8Array): string {
  return [...random(CODE_LENGTH)].map(b => CODE_CHARS[b % CODE_CHARS.length]).join('');
}

/** Typed codes are forgiving: lower case, spaces and dashes are fine. */
export const normaliseCode = (raw: unknown) => String(raw ?? '').toUpperCase().replace(/[\s-]/g, '');
export const isCode = (c: string) => c.length === CODE_LENGTH && [...c].every(ch => CODE_CHARS.includes(ch));

/** A new ASHA login from the organisation form, or an error message. */
export function parseAsha(body: any, org: string, code: string): AshaAccount | string {
  const email = String(body?.email || '').trim().toLowerCase();
  const name = String(body?.name || '').trim();
  const village = String(body?.village || '').trim();
  if (name.length < 2 || name.length > 80) return 'Name must be 2 to 80 characters.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return 'Enter a valid email address.';
  if (village.length < 2 || village.length > 80) return 'Village must be 2 to 80 characters.';
  return { email, name, org, village, code, createdAt: new Date().toISOString() };
}

export const openRequest = (link: AshaLink | null | undefined, done: DoneLog, wid: string) =>
  (link?.requests || []).find(r => !done[itemId(wid, 'request', r.id)]) || null;

export const itemId = (wid: string, reason: Reason, key: string = reason) => `${wid}:${reason}:${key}`;

const packsFor = (shortfall: number) => Math.max(1, Math.ceil(shortfall / PACK_SIZE));
const istMonth = (t: number) => new Date(t + 5.5 * 3600e3).toISOString().slice(0, 7);

/** The ASHA's list for today: who needs what, what to carry, and her month so far. */
export function buildToday(women: LinkedWoman[], done: DoneLog, now = Date.now()): TodayView {
  const items: TodayItem[] = [];
  const privateCounts: Record<Reason, number> = { request: 0, pads: 0, hb: 0, quiet: 0 };
  const hidden = (id: string, reason: Reason) => {
    const d = done[id];
    return Boolean(d && now - Date.parse(d.at) < HIDE_DAYS[reason] * DAY);
  };

  for (const w of women) {
    const s = w.snap;
    const due: TodayItem[] = [];
    const request = openRequest(w.link, done, w.wid);
    // She asked, so her name goes with the request even if she keeps it private otherwise
    if (request) items.push({ id: itemId(w.wid, 'request', request.id), reason: 'request', name: w.name, packs: packsFor(s.shortfall) });
    else if (s.periodSoon && (s.shortfall > 0 || s.supply === 'out')) due.push({ id: itemId(w.wid, 'pads'), reason: 'pads', name: w.name, packs: packsFor(s.shortfall) });
    if ((s.anaemia === 'check' || s.anaemia === 'low') && !s.hbTested) due.push({ id: itemId(w.wid, 'hb'), reason: 'hb', name: w.name });
    const joined = Math.floor((now - Date.parse(w.link.joinedAt)) / DAY);
    const quiet = s.seen.length ? s.seen[0] : joined;
    if (quiet > QUIET_DAYS && joined > QUIET_DAYS) due.push({ id: itemId(w.wid, 'quiet'), reason: 'quiet', name: w.name, quietDays: quiet });

    for (const it of due) {
      if (hidden(it.id, it.reason)) continue;
      if (w.link.shareName) items.push(it);
      else privateCounts[it.reason]++;
    }
  }

  const order = (r: Reason) => REASONS.indexOf(r);
  items.sort((a, b) => order(a.reason) - order(b.reason) || (b.packs ?? 0) - (a.packs ?? 0) || (b.quietDays ?? 0) - (a.quietDays ?? 0));

  const month = { visits: 0, packs: 0, hb: 0 };
  const thisMonth = istMonth(now);
  for (const d of Object.values(done)) {
    if (istMonth(Date.parse(d.at)) !== thisMonth) continue;
    month.visits++;
    month.packs += d.packs ?? 0;
    if (d.reason === 'hb') month.hb++;
  }

  return {
    women: women.length,
    items,
    privateCounts,
    carry: {
      packs: items.reduce((a, i) => a + (i.packs ?? 0), 0),
      hbSlips: items.filter(i => i.reason === 'hb').length,
    },
    month,
  };
}
