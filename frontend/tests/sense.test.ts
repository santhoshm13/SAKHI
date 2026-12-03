import { describe, expect, it } from 'vitest';
import { simulatedDistrict, snapshot, totals, type WomanSnapshot } from '@/lib/sense';
import { dayToIso, todayNum } from '@/lib/cyclePhase';

const woman = (over: Partial<WomanSnapshot> = {}): WomanSnapshot => ({
  seen: [0, 3, 40], pregnant: false, product: 'pad', supply: 'ok', tracksStock: true, periodSoon: false,
  padsNeeded: 0, shortfall: 0, anaemia: 'clear', hbTested: false, ...over,
});

describe('SAKHI Sense', () => {
  it('shows nothing for fewer than 5 women', () => {
    expect(totals([woman(), woman(), woman(), woman()])).toBeNull();
  });

  it('hides any count from 1 to 4 but keeps 0 and 5+', () => {
    const t = totals([...Array(6)].map(() => woman()).concat(woman({ product: 'cup' })), { protect: true })!;
    expect(t.products.pad).toBe(5);
    expect(t.products.cup).toBeNull();
    expect(t.products.cloth).toBe(0);
  });

  it('forecasts pads needed and shortfall', () => {
    const t = totals([...Array(5)].map(() => woman({ periodSoon: true, padsNeeded: 20, shortfall: 8, supply: 'low' })))!;
    expect(t.forecast.padsNeeded).toBe(100);
    expect(t.forecast.shortfallPads).toBe(40);
    expect(t.forecast.runOut).toBe(5);
  });

  it('reads a real woman with low stock and a period due', () => {
    const today = todayNum();
    const logs = [26, 25, 24, 23, 22].map(d => ({ log_date: dayToIso(today - d), flow_intensity: 'Medium' }));
    const s = snapshot({ her_profile: { cycle_length: 28 }, daily_logs: logs, hygiene: { product: 'pad', changes: [], stock: 3 } });
    expect(s.periodSoon).toBe(true);
    expect(s.supply).toBe('low');
    expect(s.shortfall).toBeGreaterThan(0);
    expect(s.seen).toEqual([22, 23, 24, 25, 26]);
  });

  it('compares this period with the one before', () => {
    const t = totals([...Array(5)].map(() => woman()), { range: 30 })!;
    expect(t.active).toEqual({ now: 5, before: 5 });
    expect(t.checkins).toEqual({ now: 10, before: 5 });
    expect(t.weekly).toHaveLength(13);
    expect(t.weekly[12]).toBe(10);
  });

  it('rounds real counts so hidden ones cannot be worked out', () => {
    const t = totals([...Array(7)].map(() => woman({ shortfall: 3 })).concat([...Array(2)].map(() => woman({ product: 'cup' }))), { protect: true })!;
    expect(t.women).toBe(10);
    expect(t.products.pad).toBe(5);
    expect(t.products.cup).toBeNull();
    expect(t.forecast.shortfallPads).toBe(20);
  });

  it('builds the same simulated district every time', () => {
    const a = simulatedDistrict().district;
    expect(a.women).toBe(440);
    expect(simulatedDistrict().district.forecast.shortfallPads).toBe(a.forecast.shortfallPads);
    expect(a.literacy!.after).toBeGreaterThan(a.literacy!.before);
  });
});
