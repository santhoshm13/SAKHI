/**
 * SAKHI Sense: the program view for NGOs, ASHA supervisors and district teams.
 *
 * Each woman's own documents are reduced to a small snapshot with the same
 * functions her app uses (cycle phase, supply check, blood-loss score, anaemia
 * watch). Only totals leave the server. For real data, counts of 1 to 4 are
 * hidden and the rest are rounded to the nearest 5, so no woman can be picked
 * out, even by subtracting one number from another. The simulated district is
 * clearly labelled and only shows the view at district scale.
 */
import { computePhase, dayNum, todayNum } from './cyclePhase';
import { EMPTY_HYGIENE, PRODUCTS, pbacByPeriod, supplyCheck, type HygieneDoc, type Product, type SupplyLevel } from './hygiene';
import { anaemiaWatch, type AnaemiaLevel } from './anaemia';
import type { LabResult } from './labs';

/** Smallest group shown. */
export const MIN_GROUP = 5;
export const RANGES = [7, 30, 90] as const;
export type Range = (typeof RANGES)[number];
/** Weeks in the check-in trend chart. */
export const TREND_WEEKS = 13;
const HISTORY_DAYS = 2 * 90;

export interface WomanSnapshot {
  /** days ago she checked in (0 = today), unique, within the last 180 days */
  seen: number[];
  pregnant: boolean;
  product: Product | null;
  supply: SupplyLevel;
  tracksStock: boolean;
  /** period due (or running) in the next 14 days */
  periodSoon: boolean;
  /** disposable pads she will need for that period */
  padsNeeded: number;
  /** pads short of that need, when she tracks her stock */
  shortfall: number;
  anaemia: AnaemiaLevel;
  hbTested: boolean;
}

export interface SenseDocs {
  her_profile?: any;
  daily_logs?: any[];
  cycle_history?: any[];
  hygiene?: HygieneDoc;
  lab_results?: LabResult[];
  tablets?: { list?: { name: string }[] };
  preg_profile?: any;
}

export function snapshot(d: SenseDocs, today = todayNum()): WomanSnapshot {
  const logs = Array.isArray(d.daily_logs) ? d.daily_logs : [];
  const history = Array.isArray(d.cycle_history) ? d.cycle_history : [];
  const hygiene = { ...EMPTY_HYGIENE, ...(d.hygiene || {}) } as HygieneDoc;
  const labs = Array.isArray(d.lab_results) ? d.lab_results : [];
  const phase = computePhase({ profile: d.her_profile, logs, cycleHistory: history, today });
  const bleeding = phase.bleedingDay !== null;
  const daysUntil = phase.late ? 0 : phase.daysUntilPeriod;
  const heavyFlow = logs.some(l => dayNum(l?.log_date) >= today - 120 && /heavy/i.test(String(l?.flow_intensity || '')));
  const supply = supplyCheck(hygiene, phase.usualPeriodLength, heavyFlow, daysUntil, bleeding);

  const disposable = hygiene.product ? PRODUCTS[hygiene.product].disposable : true;
  const periodSoon = bleeding || daysUntil <= 14;
  const padsNeeded = disposable && periodSoon ? supply.need : 0;
  const tracksStock = typeof hygiene.stock === 'number';
  const shortfall = padsNeeded && tracksStock ? Math.max(0, padsNeeded - (hygiene.stock as number)) : 0;

  const scored = pbacByPeriod(hygiene.pads).slice(-3).filter(p => p.items >= 5);
  const pbac = scored.length ? Math.max(...scored.map(p => p.score)) : null;
  const onIron = (d.tablets?.list || []).some(t => /iron|ifa|ferrous/i.test(t?.name || ''));
  const watch = anaemiaWatch(logs, labs, onIron, pbac);

  const seen = new Set<number>();
  for (const l of logs) {
    const ago = today - dayNum(l?.log_date);
    if (ago >= 0 && ago < HISTORY_DAYS) seen.add(ago);
  }

  return {
    seen: [...seen].sort((a, b) => a - b),
    pregnant: Boolean(d.preg_profile && typeof d.preg_profile === 'object'),
    product: hygiene.product,
    supply: supply.level,
    tracksStock: disposable && tracksStock,
    periodSoon,
    padsNeeded,
    shortfall,
    anaemia: watch.level,
    hbTested: Boolean(watch.lab.hb),
  };
}

// ------------------------------------------------------------ totals

/** A count, or null when it is too small to show safely. */
export type Safe = number | null;
/** This period and the one before it, for "vs previous period". */
export interface Compare { now: Safe; before: Safe }

export interface SenseTotals {
  women: Safe;
  range: Range;
  active: Compare;
  checkins: Compare;
  pregnant: Safe;
  tracksStock: Safe;
  products: Record<Product | 'unknown', Safe>;
  supply: Record<SupplyLevel, Safe>;
  forecast: { periodSoon: Safe; padsNeeded: number; shortfallPads: number; runOut: Safe };
  anaemia: Record<AnaemiaLevel, Safe>;
  flagged: Safe;
  flaggedTested: Safe;
  flaggedUntested: Safe;
  /** check-ins per week, oldest first */
  weekly: number[];
  /** Menstrual Literacy Index: share of myth questions answered correctly */
  literacy: { before: number; after: number } | null;
}

export interface TotalsOptions {
  range?: Range;
  literacy?: SenseTotals['literacy'];
  /** real data: hide 1–4 and round the rest to 5 (pads to 10) */
  protect?: boolean;
}

export function totals(women: WomanSnapshot[], opts: TotalsOptions = {}): SenseTotals | null {
  if (women.length < MIN_GROUP) return null;
  const range = opts.range ?? 30;
  const guard = opts.protect
    ? (n: number): Safe => (n === 0 ? 0 : n < MIN_GROUP ? null : Math.round(n / 5) * 5)
    : (n: number): Safe => n;
  const roundPads = (n: number) => (opts.protect ? Math.round(n / 10) * 10 : n);
  const count = (f: (w: WomanSnapshot) => boolean) => guard(women.filter(f).length);
  const sum = (f: (w: WomanSnapshot) => number) => women.reduce((a, w) => a + f(w), 0);
  const seenIn = (w: WomanSnapshot, from: number, to: number) => w.seen.some(d => d >= from && d < to);
  const daysIn = (w: WomanSnapshot, from: number, to: number) => w.seen.filter(d => d >= from && d < to).length;
  const flagged = (w: WomanSnapshot) => w.anaemia === 'check' || w.anaemia === 'low';

  const products = {} as Record<Product | 'unknown', Safe>;
  for (const k of ['pad', 'cloth', 'cup', 'tampon', 'period_underwear', 'unknown'] as const) products[k] = count(w => (w.product ?? 'unknown') === k);

  return {
    women: guard(women.length),
    range,
    active: { now: count(w => seenIn(w, 0, range)), before: count(w => seenIn(w, range, 2 * range)) },
    checkins: { now: guard(sum(w => daysIn(w, 0, range))), before: guard(sum(w => daysIn(w, range, 2 * range))) },
    pregnant: count(w => w.pregnant),
    tracksStock: count(w => w.tracksStock),
    products,
    supply: {
      ok: count(w => w.supply === 'ok'), low: count(w => w.supply === 'low'), out: count(w => w.supply === 'out'),
      untracked: count(w => w.supply === 'untracked'), reusable: count(w => w.supply === 'reusable'),
    },
    forecast: {
      periodSoon: count(w => w.periodSoon),
      padsNeeded: roundPads(sum(w => w.padsNeeded)),
      shortfallPads: roundPads(sum(w => w.shortfall)),
      runOut: count(w => w.shortfall > 0),
    },
    anaemia: { clear: count(w => w.anaemia === 'clear'), watch: count(w => w.anaemia === 'watch'), check: count(w => w.anaemia === 'check'), low: count(w => w.anaemia === 'low') },
    flagged: count(flagged),
    flaggedTested: count(w => flagged(w) && w.hbTested),
    flaggedUntested: count(w => flagged(w) && !w.hbTested),
    weekly: Array.from({ length: TREND_WEEKS }, (_, i) => {
      const from = (TREND_WEEKS - 1 - i) * 7;
      return guard(sum(w => daysIn(w, from, from + 7))) ?? 0;
    }),
    literacy: opts.literacy ?? null,
  };
}

// ------------------------------------------------------------ simulated district

export interface SenseArea { name: string; totals: SenseTotals }

const VILLAGES: [string, number, number[], [number, number], number][] = [
  // name, women, product weights [pad, cloth, cup, tampon, underwear, not set], literacy before/after, engagement
  ['Village A', 86, [52, 30, 4, 0, 1, 13], [48, 71], 0.55],
  ['Village B', 64, [38, 44, 2, 0, 0, 16], [41, 63], 0.4],
  ['Village C', 112, [61, 21, 7, 1, 2, 8], [55, 77], 0.6],
  ['Village D', 47, [30, 52, 1, 0, 0, 17], [37, 58], 0.3],
  ['Village E', 73, [47, 33, 5, 0, 1, 14], [44, 69], 0.5],
  ['Village F', 58, [55, 26, 3, 0, 0, 16], [50, 66], 0.45],
];
const PRODUCT_KEYS: (Product | null)[] = ['pad', 'cloth', 'cup', 'tampon', 'period_underwear', null];

function rng(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
}

/** Made-up women for one village. Never real data: the page labels it "simulated". */
function simulatedWomen(vi: number, seed: number): WomanSnapshot[] {
  const [, n, weights, , engagement] = VILLAGES[vi];
  const r = rng(seed + vi * 97);
  const pick = () => {
    let x = r() * weights.reduce((a, b) => a + b, 0);
    for (let i = 0; i < weights.length; i++) { x -= weights[i]; if (x < 0) return PRODUCT_KEYS[i]; }
    return null;
  };
  return Array.from({ length: n }, () => {
    const product = pick();
    const disposable = product ? PRODUCTS[product].disposable : true;
    const periodSoon = r() < 0.5;
    const need = r() < 0.2 ? 22 : 20;
    const tracked = disposable && r() < 0.7;
    const stock = tracked ? Math.floor(r() * 28) : null;
    const supply: SupplyLevel = !disposable ? 'reusable' : stock === null ? 'untracked' : stock <= 0 ? 'out' : stock < need ? 'low' : 'ok';
    const padsNeeded = disposable && periodSoon ? need : 0;
    const a = r();
    const anaemia: AnaemiaLevel = a < 0.42 ? 'clear' : a < 0.66 ? 'watch' : a < 0.9 ? 'check' : 'low';
    // Engagement grows slowly over time, so recent weeks have a little more activity
    const p = engagement * (0.5 + r());
    const seen: number[] = [];
    for (let d = 0; d < HISTORY_DAYS; d++) if (r() < p * 0.35 * (1 - d / (HISTORY_DAYS * 2.2))) seen.push(d);
    return {
      seen, pregnant: r() < 0.07, product, supply, tracksStock: tracked, periodSoon, padsNeeded,
      shortfall: padsNeeded && stock !== null ? Math.max(0, padsNeeded - stock) : 0,
      anaemia, hbTested: (anaemia === 'check' || anaemia === 'low') && r() < 0.46,
    };
  });
}

export interface SimulatedDistrict { district: SenseTotals; villages: SenseArea[] }

export function simulatedDistrict(range: Range = 30, seed = 2026): SimulatedDistrict {
  const all: WomanSnapshot[] = [];
  const villages = VILLAGES.map(([name, , , [before, after]], vi) => {
    const women = simulatedWomen(vi, seed);
    all.push(...women);
    return { name, totals: totals(women, { range, literacy: { before, after } })! };
  });
  const weight = (f: (v: typeof VILLAGES[number]) => number) =>
    Math.round(VILLAGES.reduce((s, v) => s + f(v) * v[1], 0) / all.length);
  return { district: totals(all, { range, literacy: { before: weight(v => v[3][0]), after: weight(v => v[3][1]) } })!, villages };
}
