"use client";

import { useLanguage } from "@/context/LanguageContext";
import { useMomCheckIn, type CheckInProps } from "@/lib/useMomCheckIn";

export default function PregnancyDailyCheckIn(props: CheckInProps) {
  const { t } = useLanguage();
  const q = useMomCheckIn(t, props);
  return (
    <section className="flex flex-col gap-3 text-sm text-plum-900">
      <div className="flex items-center justify-between">
        <span>{q.step + 1} / {q.total}</span>
        {q.step > 0 && <button type="button" disabled={q.saving} className="underline p-2" onClick={q.back}>{t("common.back")}</button>}
      </div>
      {q.urgent && <p role="alert" className="rounded-xl p-3 bg-red-50 text-red-900 font-semibold">{t("maternal.urgent")}</p>}
      {q.highSugar && <p role="status">{t("maternal.review")}</p>}
      <h3 aria-live="polite" className="font-semibold text-base">{q.title}</h3>
      <div key={q.step} className="flex flex-wrap gap-2">
        {q.options.map(({ id, label }) => (
          <button type="button" key={id} disabled={q.saving} aria-pressed={q.selected(id)} onClick={() => q.choose(id)}
            className={`min-h-11 rounded-2xl border px-4 py-2 ${q.selected(id) ? "bg-plum-900 text-white" : "bg-white border-pink-200 hover:bg-pink-50"}`}>
            {label}
          </button>
        ))}
      </div>
      {q.failed && <p role="alert">{t("maternal.failed")}</p>}
      {q.final && <button type="button" disabled={!q.ready} onClick={q.submit} className="bg-plum-900 text-white rounded-2xl p-3 disabled:opacity-50">
        {t(q.saving ? "common.saving" : "pregnancy.completeCheckIn")}
      </button>}
    </section>
  );
}
