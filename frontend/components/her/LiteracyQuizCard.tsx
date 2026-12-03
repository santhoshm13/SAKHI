"use client";

import { useState } from "react";
import { CheckCircle, Lightbulb, XCircle } from "@phosphor-icons/react";
import { useLanguage } from "@/context/LanguageContext";
import { panelCard } from "@/components/her/HerPanels";
import { useUserDoc } from "@/hooks/useUserDoc";
import { ANSWERS, EMPTY_LITERACY, QUESTIONS, quizStep, recordAttempt, scoreOf, type LiteracyDoc } from "@/lib/literacy";

const pill = (on: boolean) =>
  `min-h-[44px] rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lavender-500 ${on ? "border-plum-900 bg-plum-900 text-cream" : "border-plum-900/15 bg-white text-plum-900 hover:bg-lavender-50"}`;

/** Five true/false period myths, before use and again after 30 days (the Menstrual Literacy Index). */
export default function LiteracyQuizCard({ className = "" }: { className?: string }) {
  const { t } = useLanguage();
  const { doc, save, loaded } = useUserDoc<LiteracyDoc>("literacy", EMPTY_LITERACY);
  const [answers, setAnswers] = useState<(boolean | null)[]>(() => Array(QUESTIONS).fill(null));
  const [result, setResult] = useState<number | null>(null);
  const [nudge, setNudge] = useState(false);

  const step = quizStep(doc);
  // Wait for her saved scores, so the first quiz never flashes up before them
  const asking = loaded && result === null && (step.step === "baseline" || step.step === "followup");
  const total = QUESTIONS;

  const submit = () => {
    if (answers.some(a => a === null)) { setNudge(true); return; }
    const score = scoreOf(answers);
    setResult(score);
    save(prev => recordAttempt(prev, score));
  };

  return (
    <section className={`${panelCard} ${className}`} aria-labelledby="quiz-title">
      <h3 id="quiz-title" className="flex items-center gap-2 text-xl font-semibold tracking-tight text-plum-900">
        <Lightbulb weight="duotone" className="h-5 w-5" aria-hidden="true" /> {t("quiz.title")}
      </h3>

      {asking && (
        <>
          <p className="mt-1 text-sm text-plum-900/70">{step.step === "followup" ? t("quiz.introFollowup") : t("quiz.intro")}</p>
          <ol className="mt-4 space-y-4">
            {ANSWERS.map((_, i) => (
              <li key={i}>
                <fieldset>
                  <legend className="text-sm font-medium text-plum-900">{i + 1}. {t(`quiz.q${i + 1}`)}</legend>
                  <div className="mt-2 flex gap-2">
                    {[true, false].map(v => (
                      <button key={String(v)} type="button" aria-pressed={answers[i] === v} className={pill(answers[i] === v)}
                        onClick={() => { setNudge(false); setAnswers(a => a.map((x, j) => (j === i ? v : x))); }}>
                        {v ? t("quiz.true") : t("quiz.false")}
                      </button>
                    ))}
                  </div>
                </fieldset>
              </li>
            ))}
          </ol>
          <button type="button" onClick={submit}
            className="mt-5 min-h-[44px] rounded-full bg-plum-900 px-5 text-sm font-semibold text-cream hover:bg-plum-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lavender-500">
            {t("quiz.submit")}
          </button>
          {nudge && <p role="alert" className="mt-2 text-sm text-rose-700">{t("quiz.answerAll")}</p>}
        </>
      )}

      {result !== null && (
        <div aria-live="polite">
          <p className="mt-2 text-base font-semibold text-plum-900">{t("quiz.score", { score: result, total })}</p>
          <ul className="mt-3 space-y-2">
            {ANSWERS.map((a, i) => (
              <li key={i} className="flex gap-2 text-sm text-plum-900/80">
                {answers[i] === a
                  ? <CheckCircle weight="fill" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-label={t("quiz.correct")} />
                  : <XCircle weight="fill" className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-label={t("quiz.notQuite")} />}
                <span><span className="font-medium text-plum-900">{t(`quiz.q${i + 1}`)}</span> {a ? t("quiz.true") : t("quiz.false")}. {t(`quiz.f${i + 1}`)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Saves are optimistic, so after submitting, step already shows the saved attempt */}
      {step.step === "wait" && (
        <p className="mt-3 text-sm text-plum-900/80">
          {result === null && `${t("quiz.score", { score: step.baseline.score, total })} `}{t("quiz.waitDays", { days: step.daysLeft })}
        </p>
      )}
      {step.step === "done" && (
        <p className="mt-3 text-sm font-medium text-plum-900">{t("quiz.done", { before: step.baseline.score, after: step.followup.score, total })}</p>
      )}

      <p className="mt-4 text-xs text-plum-900/55">{t("quiz.private")}</p>
    </section>
  );
}
