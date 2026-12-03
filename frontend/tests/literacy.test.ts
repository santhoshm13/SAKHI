import { describe, expect, it } from 'vitest';
import { ANSWERS, literacyIndex, quizStep, recordAttempt, scoreOf } from '@/lib/literacy';

const DAY = 864e5;
const t0 = new Date('2026-11-01T10:00:00Z');

describe('Menstrual Literacy Index', () => {
  it('scores answers against the key', () => {
    expect(scoreOf([...ANSWERS])).toBe(5);
    expect(scoreOf(ANSWERS.map(a => !a))).toBe(0);
    expect(scoreOf([null, null, true, null, true])).toBe(2);
  });

  it('moves from baseline to a 30-day wait to the follow-up', () => {
    let doc = recordAttempt({}, 2, t0);
    expect(quizStep(doc, t0.getTime() + 10 * DAY)).toMatchObject({ step: 'wait', daysLeft: 20 });
    // A second submit during the wait changes nothing
    expect(recordAttempt(doc, 5, new Date(t0.getTime() + DAY))).toEqual(doc);
    const later = new Date(t0.getTime() + 30 * DAY);
    expect(quizStep(doc, later.getTime()).step).toBe('followup');
    doc = recordAttempt(doc, 4, later);
    expect(quizStep(doc)).toMatchObject({ step: 'done', baseline: { score: 2 }, followup: { score: 4 } });
  });

  it('ignores tampered scores', () => {
    expect(quizStep({ baseline: { at: t0.toISOString(), score: 99 } }).step).toBe('baseline');
    expect(quizStep({ baseline: { at: 'nope', score: 3 } } as any).step).toBe('baseline');
  });

  it('reports paired before/after only for 5 or more women', () => {
    const pair = (b: number, a: number) => ({ baseline: { at: t0.toISOString(), score: b }, followup: { at: t0.toISOString(), score: a } });
    const four = [pair(2, 4), pair(3, 5), pair(1, 3), pair(2, 4)];
    expect(literacyIndex([...four, { baseline: { at: t0.toISOString(), score: 0 } }, null], 5)).toBeNull();
    expect(literacyIndex([...four, pair(2, 4), null, 'junk'], 5)).toEqual({ before: 40, after: 80 });
  });
});
