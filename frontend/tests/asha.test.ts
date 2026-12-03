import { describe, expect, it } from 'vitest';
import { buildToday, isCode, itemId, normaliseCode, parseAsha, randomCode, type LinkedWoman } from '@/lib/asha';
import type { WomanSnapshot } from '@/lib/sense';

const NOW = Date.parse('2026-12-04T06:00:00Z');
const daysAgo = (n: number) => new Date(NOW - n * 864e5).toISOString();

const snap = (over: Partial<WomanSnapshot> = {}): WomanSnapshot => ({
  seen: [0], updates: {}, pregnant: false, product: 'pad', supply: 'ok', tracksStock: true,
  periodSoon: false, padsNeeded: 0, shortfall: 0, anaemia: 'clear', hbTested: false, ...over,
});
const woman = (wid: string, over: Partial<WomanSnapshot> = {}, link: Partial<LinkedWoman['link']> = {}): LinkedWoman => ({
  wid, name: `Woman ${wid}`, snap: snap(over),
  link: { code: 'K7M2QX', shareName: true, joinedAt: daysAgo(60), requests: [], ...link },
});

describe('ASHA codes', () => {
  it('makes 6-character codes without look-alike characters', () => {
    const code = randomCode(n => Uint8Array.from({ length: n }, (_, i) => i * 41));
    expect(isCode(code)).toBe(true);
    expect(code).not.toMatch(/[01OIL]/);
  });
  it('forgives lower case, spaces and dashes', () => {
    expect(normaliseCode(' k7m-2qx ')).toBe('K7M2QX');
    expect(isCode('K7M2Q')).toBe(false);
  });
  it('checks the organisation form', () => {
    expect(parseAsha({ name: 'Lakshmi', email: 'L@x.in', village: 'Village A' }, 'NGO', 'K7M2QX')).toMatchObject({ email: 'l@x.in', org: 'NGO', code: 'K7M2QX' });
    expect(typeof parseAsha({ name: 'L', email: 'l@x.in', village: 'A1' }, 'NGO', 'K7M2QX')).toBe('string');
  });
});

describe('ASHA Today list', () => {
  it('lists pad requests first and packs to carry', () => {
    const view = buildToday([
      woman('a', { periodSoon: true, shortfall: 8 }),
      woman('b', { anaemia: 'check' }),
      woman('c', {}, { requests: [{ id: 'r1', at: daysAgo(1) }] }),
    ], {}, NOW);
    expect(view.items.map(i => i.reason)).toEqual(['request', 'pads', 'hb']);
    expect(view.items[1].packs).toBe(2);
    expect(view.carry).toEqual({ packs: 3, hbSlips: 1 });
  });

  it('counts women who keep their name private without listing them', () => {
    const view = buildToday([woman('a', { periodSoon: true, supply: 'out' }, { shareName: false })], {}, NOW);
    expect(view.items).toEqual([]);
    expect(view.privateCounts.pads).toBe(1);
  });

  it('lists a private woman when she asks for pads herself', () => {
    const view = buildToday([woman('a', {}, { shareName: false, requests: [{ id: 'r1', at: daysAgo(0) }] })], {}, NOW);
    expect(view.items).toMatchObject([{ reason: 'request', name: 'Woman a' }]);
  });

  it('hides done items for a while and closes requests for good', () => {
    const women = [woman('a', { anaemia: 'low' }, { requests: [{ id: 'r1', at: daysAgo(40) }] })];
    const done = {
      [itemId('a', 'request', 'r1')]: { at: daysAgo(35), reason: 'request' as const, packs: 1 },
      [itemId('a', 'hb')]: { at: daysAgo(2), reason: 'hb' as const },
    };
    expect(buildToday(women, done, NOW).items).toEqual([]);
    // 31 days after the Hb referral, she shows again if still untested
    const later = NOW + 30 * 864e5;
    expect(buildToday(women, done, later).items.map(i => i.reason)).toContain('hb');
  });

  it('flags women quiet for more than 14 days, but not new joiners', () => {
    const view = buildToday([
      woman('a', { seen: [20] }),
      woman('b', { seen: [] }, { joinedAt: daysAgo(3) }),
    ], {}, NOW);
    expect(view.items).toMatchObject([{ reason: 'quiet', quietDays: 20 }]);
  });

  it('counts this month from the done log', () => {
    const done = {
      x: { at: daysAgo(1), reason: 'pads' as const, packs: 2 },
      y: { at: daysAgo(2), reason: 'hb' as const },
      z: { at: daysAgo(40), reason: 'pads' as const, packs: 5 },
    };
    expect(buildToday([], done, NOW).month).toEqual({ visits: 2, packs: 2, hb: 1 });
  });
});
