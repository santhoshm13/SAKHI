"use client";

import React from "react";
import { Baby, ChatCircleDots, Drop, FirstAid, Footprints, Heartbeat } from "@phosphor-icons/react";
import { useLanguage } from "@/context/LanguageContext";

type Mode = "her" | "mom";

const FEATURES = {
  her: [
    { icon: Drop, key: "herFeature1" },
    { icon: ChatCircleDots, key: "herFeature2" },
    { icon: FirstAid, key: "herFeature3" },
  ],
  mom: [
    { icon: Baby, key: "momFeature1" },
    { icon: Footprints, key: "momFeature2" },
    { icon: Heartbeat, key: "momFeature3" },
  ],
} as const;

/** Horizontal track with a marker, shared by the cycle-phase and pregnancy-week readings. */
function Track({ segments, at, ticks }: { segments: { span: number; color: string }[]; at: number; ticks: string[] }) {
  const total = segments.reduce((n, sg) => n + sg.span, 0);
  return (
    <div className="mt-3">
      <div className="relative flex h-2 w-full gap-0.5">
        {segments.map((sg, i) => (
          <span key={i} className="h-full rounded-full" style={{ flex: sg.span, background: sg.color }} />
        ))}
        <span
          className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-plum-900 bg-cream"
          style={{ left: `${(at / total) * 100}%` }}
        />
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] text-cream/50 tabular-nums">
        {ticks.map((tk) => (
          <span key={tk}>{tk}</span>
        ))}
      </div>
    </div>
  );
}

/** Honest product preview for the auth stage: a sample reading plus three real features per mode. */
export function AuthStagePreview({ mode }: { mode: Mode }) {
  const { t } = useLanguage();
  const week = 32;

  return (
    <div className="w-full max-w-md rounded-[28px] bg-cream/[0.06] p-6 ring-1 ring-cream/10 backdrop-blur-sm">
      <div className="flex items-center gap-5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={mode === "her" ? "/her-mode-preview.png" : "/mom-mode-preview.png"}
          alt=""
          className="h-28 w-28 shrink-0 rounded-[20px] object-cover ring-1 ring-cream/15 xl:h-32 xl:w-32"
        />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium uppercase tracking-wider text-lavender-200/80">
            {t("auth.samplePreview", "Sample preview")}
          </p>
          <p className="mt-1 text-2xl font-semibold tracking-tight text-cream tabular-nums xl:text-3xl">
            {mode === "her"
              ? t("auth.sampleCycleDay", "Day 14 of 28")
              : t("auth.sampleWeek", "Week {week}").replace("{week}", String(week))}
          </p>
          <p className="mt-0.5 text-sm text-cream/70">
            {mode === "her"
              ? t("auth.sampleCyclePhase", "Fertile window")
              : t("auth.sampleTrimester", "Third trimester")}
          </p>
          {mode === "her" ? (
            <Track
              at={13.5}
              ticks={["1", "7", "14", "21", "28"]}
              segments={[
                { span: 5, color: "var(--color-blush-400)" },
                { span: 8, color: "var(--color-lavender-300)" },
                { span: 3, color: "var(--color-blush-200)" },
                { span: 12, color: "var(--color-lavender-500)" },
              ]}
            />
          ) : (
            <Track
              at={week - 0.5}
              ticks={["1", "13", "27", "40"]}
              segments={[
                { span: 13, color: "var(--color-lavender-300)" },
                { span: 14, color: "var(--color-lavender-400)" },
                { span: 13, color: "var(--color-blush-300)" },
              ]}
            />
          )}
        </div>
      </div>

      <ul className="mt-5 space-y-3.5 border-t border-cream/10 pt-5 [@media(max-height:684px)]:mt-4 [@media(max-height:684px)]:space-y-2.5 [@media(max-height:684px)]:pt-4 [@media(max-height:576px)]:hidden">
        {FEATURES[mode].map(({ icon: Icon, key }) => (
          <li key={key} className="flex items-start gap-3 [@media(max-height:774px)]:items-center">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cream/10 text-lavender-200">
              <Icon size={17} weight="duotone" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-cream">{t(`landing.${key}Title`)}</p>
              <p className="mt-0.5 text-sm leading-relaxed text-cream/70 [@media(max-height:774px)]:hidden">{t(`landing.${key}Body`)}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
