import type { SenseArea, SenseTotals } from "@/lib/sense";

type T = (path: string, params?: Record<string, string | number>) => string;

const cell = (v: string | number | null) => {
  const s = v === null ? "<5" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** One row for the whole area, then one per village. Hidden counts stay "<5". */
export function downloadCsv(t: T, source: string, range: number, generatedAt: string, areaName: string, district: SenseTotals, villages: SenseArea[]) {
  const head = ["sense.area", "sense.table.women", "sense.table.active", "sense.kpi.checkins", "sense.kpi.periodSoon", "sense.table.runOut",
    "sense.table.short", "sense.table.reusable", "sense.table.hbPending", "sense.literacyBefore", "sense.literacyAfter"].map(k => t(k));
  const rows = [{ name: areaName, totals: district }, ...villages].map(({ name, totals: x }) => [
    name, x.women, x.active.now, x.checkins.now, x.forecast.periodSoon, x.forecast.runOut, x.forecast.shortfallPads,
    x.supply.reusable, x.flaggedUntested, x.literacy?.before ?? "", x.literacy?.after ?? "",
  ]);
  const text = "﻿" + [head, ...rows].map(r => r.map(cell).join(",")).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  a.download = `sakhi-sense-${source}-${range}d-${generatedAt.slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}
