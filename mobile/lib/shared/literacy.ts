// GENERATED from frontend/lib/literacy.ts by scripts/sync-shared.mjs. Do not edit here.
/**
 * Menstrual Literacy Index: a five-question true/false myth quiz, taken once
 * before use and again after FOLLOWUP_DAYS. Only the score and date are kept,
 * never her answers. Shared by the web card, the mobile card and SAKHI Sense.
 */

export const QUESTIONS = 5;
export const FOLLOWUP_DAYS = 30;

/** The correct answer to each statement, in order (translation keys quiz.q1..q5). */
export const ANSWERS: readonly boolean[] = [false, false, true, false, true];

export interface Attempt { at: string; score: number }
export interface LiteracyDoc { baseline?: Attempt; followup?: Attempt }

export const EMPTY_LITERACY: LiteracyDoc = {};

const DAY = 864e5;

export function scoreOf(answers: (boolean | null)[]): number {
  return ANSWERS.reduce((n, a, i) => n + (answers[i] === a ? 1 : 0), 0);
}

const validAttempt = (a: unknown): a is Attempt =>
  !!a && typeof a === 'object'
  && Number.isInteger((a as Attempt).score) && (a as Attempt).score >= 0 && (a as Attempt).score <= QUESTIONS
  && !Number.isNaN(Date.parse((a as Attempt).at));

export type QuizStep =
  | { step: 'baseline' }
  | { step: 'wait'; daysLeft: number; baseline: Attempt }
  | { step: 'followup'; baseline: Attempt }
  | { step: 'done'; baseline: Attempt; followup: Attempt };

export function quizStep(doc: LiteracyDoc | null | undefined, now = Date.now()): QuizStep {
  const baseline = validAttempt(doc?.baseline) ? doc!.baseline! : null;
  if (!baseline) return { step: 'baseline' };
  const followup = validAttempt(doc?.followup) ? doc!.followup! : null;
  if (followup) return { step: 'done', baseline, followup };
  const daysLeft = Math.ceil(FOLLOWUP_DAYS - (now - Date.parse(baseline.at)) / DAY);
  return daysLeft > 0 ? { step: 'wait', daysLeft, baseline } : { step: 'followup', baseline };
}

/** Save one finished attempt into the right slot. */
export function recordAttempt(doc: LiteracyDoc, score: number, now = new Date()): LiteracyDoc {
  const s = quizStep(doc, now.getTime());
  const attempt = { at: now.toISOString(), score };
  if (s.step === 'baseline') return { baseline: attempt };
  if (s.step === 'followup') return { ...doc, followup: attempt };
  return doc;
}

/**
 * Before/after average score in percent, over women who took both quizzes
 * (paired, so the change is not just different women answering).
 * Null below minGroup women, so no small group can be singled out.
 */
export function literacyIndex(docs: unknown[], minGroup: number): { before: number; after: number } | null {
  const pairs = docs
    .map(d => quizStep(d as LiteracyDoc))
    .filter((s): s is Extract<QuizStep, { step: 'done' }> => s.step === 'done');
  if (pairs.length < minGroup) return null;
  const pct = (f: (s: typeof pairs[number]) => number) =>
    Math.round((pairs.reduce((a, s) => a + f(s), 0) / pairs.length / QUESTIONS) * 100);
  return { before: pct(s => s.baseline.score), after: pct(s => s.followup.score) };
}
