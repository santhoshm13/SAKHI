"use client";

import { useState } from "react";
import { CaretDown, CaretUp } from "@phosphor-icons/react";
import { useLanguage } from "@/context/LanguageContext";
import type { Safe, SenseArea } from "@/lib/sense";
import { fmt } from "./parts";

const COLS: [string, (v: SenseArea) => Safe][] = [
  ["women", v => v.totals.women],
  ["active", v => v.totals.active.now],
  ["runOut", v => v.totals.forecast.runOut],
  ["short", v => v.totals.forecast.shortfallPads],
  ["reusable", v => v.totals.supply.reusable],
  ["hbPending", v => v.totals.flaggedUntested],
  ["literacy", v => v.totals.literacy?.after ?? null],
];

/** Villages side by side. Choosing one filters the whole page. */
export function VillageTable({ villages, selected, onSelect }: { villages: SenseArea[]; selected: string; onSelect: (name: string) => void }) {
  const { t } = useLanguage();
  const [sort, setSort] = useState<{ col: number; desc: boolean }>({ col: 3, desc: true });
  const get = COLS[sort.col][1];
  const rows = [...villages].sort((a, b) => ((get(a) ?? -1) - (get(b) ?? -1)) * (sort.desc ? -1 : 1));
  const toggle = (col: number) => setSort(s => ({ col, desc: s.col === col ? !s.desc : true }));

  return (
    <div className="-mx-4 overflow-x-auto md:mx-0">
      <table className="w-full min-w-[640px] text-sm">
        <thead>
          <tr className="border-b border-plum-900/10 text-left text-xs text-plum-700/80">
            <th scope="col" className="px-4 py-2 font-medium md:pl-0">{t("sense.table.village")}</th>
            {COLS.map(([key], i) => (
              <th key={key} scope="col" className="px-2 py-2 text-right font-medium"
                aria-sort={sort.col === i ? (sort.desc ? "descending" : "ascending") : "none"}>
                <button type="button" onClick={() => toggle(i)}
                  className="inline-flex min-h-[32px] items-center gap-1 rounded hover:text-plum-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-lavender-500">
                  {t(`sense.table.${key}`)}
                  {sort.col === i && (sort.desc ? <CaretDown size={10} aria-hidden /> : <CaretUp size={10} aria-hidden />)}
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(v => {
            const on = v.name === selected;
            const lit = v.totals.literacy;
            return (
              <tr key={v.name} className={`border-b border-plum-900/5 ${on ? "bg-lavender-50" : "hover:bg-cream"}`}>
                <th scope="row" className="px-4 py-1.5 text-left font-medium md:pl-0">
                  <span className="hidden print:inline">{v.name}</span>
                  <button type="button" aria-pressed={on} onClick={() => onSelect(on ? "" : v.name)}
                    className="min-h-[36px] rounded text-left text-plum-900 underline decoration-lavender-300 underline-offset-4 hover:decoration-plum-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-lavender-500">
                    {v.name}
                  </button>
                </th>
                {COLS.map(([key, f]) => (
                  <td key={key} className={`px-2 py-1.5 text-right tabular-nums ${key === "short" && (f(v) ?? 0) > 0 ? "font-semibold text-rose-700" : ""}`}>
                    {key === "literacy" ? (lit ? `${lit.before}% → ${lit.after}%` : "–") : fmt(f(v))}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
