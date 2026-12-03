"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Basket, ChartLineUp, Lightbulb, UserCircleCheck } from "@phosphor-icons/react";
import { Reveal } from "@/components/Reveal";
import { useLanguage } from "@/context/LanguageContext";

const STEPS = [
  [Basket, "Ask", "bg-blush-100 text-blush-500"],
  [UserCircleCheck, "Bring", "bg-lavender-100 text-lavender-600"],
  [ChartLineUp, "Plan", "bg-amber-50 text-amber-700"],
  [Lightbulb, "Teach", "bg-emerald-50 text-emerald-700"],
] as const;

const focus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lavender-500 focus-visible:ring-offset-2 focus-visible:ring-offset-cream";

/**
 * Programs: the loop between a woman, her ASHA worker and SAKHI Sense.
 * Numbers come from the labelled simulated district, never real users.
 */
export function Programs() {
  const { t } = useLanguage();
  const [demo, setDemo] = useState<{ runOut: number | null; requested: number | null; women: number | null } | null>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/sense?source=demo&range=30")
      .then(r => (r.ok ? r.json() : null))
      .then(j => { if (alive && j?.district) setDemo({ ...j.district.forecast, women: j.district.women }); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  return (
    <section className="relative px-6 py-24 sm:py-32">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-start">
        <div className="lg:sticky lg:top-28">
          <Reveal>
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-lavender-600">{t("landing.programsKicker")}</p>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 className="mt-3 text-balance text-3xl font-semibold leading-[1.1] tracking-tight text-plum-900 sm:text-4xl lg:text-[2.7rem]">
              {t("landing.programsTitle1")}{" "}
              <span className="display-serif font-normal text-blush-500">{t("landing.programsTitle2")}</span>
            </h2>
          </Reveal>
          <Reveal delay={0.12}>
            <p className="mt-6 max-w-md text-pretty leading-relaxed text-ink-soft">{t("landing.programsDesc")}</p>
          </Reveal>

          <Reveal delay={0.18}>
            <div className="mt-8 flex max-w-md items-stretch gap-3" aria-live="polite">
              <div className="flex-1 rounded-2xl bg-white/70 px-4 py-3">
                <p className="text-3xl font-semibold tabular-nums text-blush-500">{demo?.runOut ?? "–"}</p>
                <p className="mt-0.5 text-xs leading-snug text-ink-soft">{t("landing.programsStatForecast")}</p>
              </div>
              <div className="flex-1 rounded-2xl bg-white/70 px-4 py-3">
                <p className="text-3xl font-semibold tabular-nums text-lavender-600">{demo?.requested ?? "–"}</p>
                <p className="mt-0.5 text-xs leading-snug text-ink-soft">{t("landing.programsStatAsked")}</p>
              </div>
            </div>
            <p className="mt-2 text-xs text-ink-faint">{t("landing.programsStatNote", { n: demo?.women ?? "–" })}</p>
          </Reveal>

          <Reveal delay={0.24}>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/sense-demo"
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-full bg-plum-900 px-6 py-3 text-sm font-semibold text-cream transition-[background-color,transform] duration-150 hover:bg-plum-800 active:scale-[0.98] ${focus}`}>
                {t("landing.programsCtaDemo")} <ArrowRight weight="bold" className="h-4 w-4" aria-hidden />
              </Link>
              <Link href="/login"
                className={`inline-flex min-h-[44px] items-center rounded-full border border-plum-700/20 bg-white/70 px-6 py-3 text-sm font-semibold text-plum-900 transition-[background-color,border-color,transform] duration-150 hover:border-plum-700/40 hover:bg-white active:scale-[0.98] ${focus}`}>
                {t("landing.programsCtaOrg")}
              </Link>
            </div>
          </Reveal>
        </div>

        {/* The loop, read top to bottom: she asks, her ASHA brings, the district plans, awareness is measured */}
        <ol className="relative">
          <span aria-hidden className="absolute bottom-10 left-[21px] top-10 sm:left-[27px] w-px bg-gradient-to-b from-blush-200 via-lavender-200 to-emerald-200" />
          {STEPS.map(([Icon, key, tone], i) => (
            <li key={key}>
              <Reveal delay={0.08 * i}>
                <div className={`relative flex gap-3.5 sm:gap-5 ${i < STEPS.length - 1 ? "pb-8" : ""}`}>
                  <span className={`relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full ring-[6px] sm:h-14 sm:w-14 sm:ring-8 ring-cream ${tone}`}>
                    <Icon weight="duotone" className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden />
                  </span>
                  <div className="glass-strong min-w-0 flex-1 rounded-[22px] p-4 sm:p-6">
                    <p className="text-xs font-semibold tabular-nums text-ink-faint">{String(i + 1).padStart(2, "0")}</p>
                    <h3 className="mt-1 text-lg font-semibold text-plum-900">{t(`landing.programsStep${key}Title`)}</h3>
                    <p className="mt-1.5 text-pretty break-words leading-relaxed text-ink-soft">{t(`landing.programsStep${key}`)}</p>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
