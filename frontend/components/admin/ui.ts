/** Shared types, formatting and styles for the master admin panel. */

export interface AdminUser {
  email: string; name: string | null; provider: string | null; joined: string | null;
  lastActive: string | null; checkins: number; her: boolean; mom: boolean;
}

const DAY = 864e5;

export const date = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }) : "–";

export const within = (iso: string | null, days: number) => Boolean(iso && Date.now() - Date.parse(iso) < days * DAY);

const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lavender-500";
export const card = "rounded-xl border border-plum-900/10 bg-white";
export const input = `mt-1 min-h-[42px] w-full rounded-lg border border-plum-900/20 bg-white px-3 text-sm ${focus}`;
export const btnPrimary = `inline-flex min-h-[40px] items-center justify-center gap-2 rounded-full bg-plum-900 px-4 text-sm font-semibold text-cream hover:bg-plum-800 disabled:opacity-60 ${focus}`;
export const btnOutline = `inline-flex min-h-[40px] items-center justify-center gap-2 rounded-full border border-plum-900/15 bg-white px-4 text-sm font-medium text-plum-900 hover:bg-lavender-50 disabled:opacity-60 ${focus}`;
