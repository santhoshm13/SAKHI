"use client";

import { Check, Footprints } from "@phosphor-icons/react";
import { panelCard } from "@/components/her/HerPanels";
import { useLanguage } from "@/context/LanguageContext";
import { useDynamicTranslations } from "@/hooks/useDynamicTranslations";
import { formatLocalizedDate } from "@/lib/formatDate";
import { dayKey } from "@/hooks/useUserDoc";
import type { PP } from "@/components/Postpartum";
import { effectiveAgeStart } from "@/lib/postpartum";
import { monthsOld } from "@/lib/babyGrowth";
import { AREA_LABEL, milestoneView, type MilestoneView } from "@/lib/milestones";

const ageText = (m: number) => (m < 1 ? "the first month" : m < 2 ? "about 6 weeks" : `about ${Math.round(m)} months`);

/** What baby can do, what's coming next, and which ones are worth a check-up. */
export default function MilestonesCard({ pp, dueDate, className = "" }: { pp: PP; dueDate?: string | null; className?: string }) {
  const { t, language } = useLanguage();
  const { doc, save } = pp;
  const today = dayKey();
  const age = effectiveAgeStart(doc.birth_date || today, dueDate);
  const months = monthsOld(age.from, today);
  const view = doc.birth_date ? milestoneView(months, doc.milestones || {}) : [];
  const late = view.filter(v => v.state === "late");
  const current = view.filter(v => v.state === "now" || v.state === "soon");
  const done = view.filter(v => v.state === "done");
  const fmt = (d: string) => formatLocalizedDate(d + "T00:00:00", language, { day: "numeric", month: "short" });
  const tx = useDynamicTranslations([
    ...view.flatMap(m => [m.text, AREA_LABEL[m.area], m.done ? `since ${fmt(m.done)}` : `most babies by ${ageText(m.typical)}`]),
    "Tick each one the first time you see it. Every baby goes at their own pace.",
    "Sakhi counts age from the due date because baby was born early.",
    "Worth asking your doctor about",
    "Most babies do these by now. It may be nothing, but checking early helps: ask your doctor, or the RBSK team about the free District Early Intervention Centre.",
    "Now and coming up",
    "Nothing new to look for right now.",
    "See a doctor soon, at any age, if baby stops doing something they could do before, doesn't respond to sounds, or one side of the body seems weaker than the other.",
  ]);
  if (!doc.birth_date) return null;

  const mark = (id: string, on: boolean) => save(d => {
    const next = { ...(d.milestones || {}) };
    if (on) next[id] = today; else delete next[id];
    return { ...d, milestones: next };
  });

  const Row = ({ m }: { m: MilestoneView }) => (
    <li className="flex items-start gap-3 rounded-2xl border border-plum-900/[0.07] bg-white/80 px-3 py-2.5">
      <button type="button" role="checkbox" aria-checked={Boolean(m.done)} onClick={() => mark(m.id, !m.done)}
        aria-label={`${m.text}${m.done ? ", done" : ""}`}
        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lavender-500 ${m.done ? "border-emerald-500 bg-emerald-500 text-white" : "border-plum-900/25 bg-white hover:bg-lavender-50"}`}>
        {m.done && <Check weight="bold" className="h-3.5 w-3.5" aria-hidden="true" />}
      </button>
      <span className="min-w-0 flex-1 text-sm">
        <span className={m.done ? "text-ink-soft" : "text-plum-900"}>{tx(m.text)}</span>
        <span className="block text-[11px] text-ink-faint">
          {tx(AREA_LABEL[m.area])} · {tx(m.done ? `since ${fmt(m.done)}` : `most babies by ${ageText(m.typical)}`)}
        </span>
      </span>
    </li>
  );

  return (
    <section className={`${panelCard} ${className}`} aria-labelledby="milestones-title">
      <div className="flex items-center gap-2 mb-1">
        <Footprints weight="duotone" className="h-5 w-5 text-lavender-500" aria-hidden="true" />
        <h3 id="milestones-title" className="text-xl font-semibold tracking-tight text-plum-900">{t("mom.milestonesTitle")}</h3>
      </div>
      <p className="text-xs text-ink-soft mb-4">
        {tx("Tick each one the first time you see it. Every baby goes at their own pace.")}
        {age.corrected && ` ${tx("Sakhi counts age from the due date because baby was born early.")}`}
      </p>

      {late.length > 0 && (
        <div className="mb-4 rounded-2xl bg-amber-50 p-4" role="note">
          <p className="text-sm font-semibold text-amber-900">{tx("Worth asking your doctor about")}</p>
          <p className="mt-0.5 mb-3 text-sm text-amber-900/90">
            {tx("Most babies do these by now. It may be nothing, but checking early helps: ask your doctor, or the RBSK team about the free District Early Intervention Centre.")}
          </p>
          <ul className="space-y-2">{late.map(m => <Row key={m.id} m={m} />)}</ul>
        </div>
      )}

      {current.length > 0 ? (
        <>
          <p className="mb-2 text-sm font-medium text-plum-900">{tx("Now and coming up")}</p>
          <ul className="space-y-2">{current.map(m => <Row key={m.id} m={m} />)}</ul>
        </>
      ) : late.length === 0 && (
        <p className="text-sm text-ink-soft">{tx("Nothing new to look for right now.")}</p>
      )}

      {done.length > 0 && (
        <details className="mt-4 text-sm">
          <summary className="cursor-pointer text-ink-soft hover:text-plum-900">{t("charts.done")} ({done.length})</summary>
          <ul className="mt-2 space-y-2">{done.map(m => <Row key={m.id} m={m} />)}</ul>
        </details>
      )}

      <p className="mt-4 text-xs text-ink-faint">{tx("See a doctor soon, at any age, if baby stops doing something they could do before, doesn't respond to sounds, or one side of the body seems weaker than the other.")}</p>
    </section>
  );
}
