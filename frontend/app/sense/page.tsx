"use client";

import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { DownloadSimple, Printer, WarningCircle } from "@phosphor-icons/react";
import { useLanguage } from "@/context/LanguageContext";
import LanguageSelector from "@/components/LanguageSelector";
import { RANGES, type Range, type SenseArea, type SenseTotals } from "@/lib/sense";
import { Bars, C, Card, Delta, Kpi, Segment, fmt } from "@/components/sense/parts";
import { ProfileMenu, type Viewer } from "@/components/sense/ProfileMenu";
import { VillageTable } from "@/components/sense/VillageTable";
import { downloadCsv } from "@/components/sense/csv";

type Source = "demo" | "live";
type ErrorCode = "key" | "unavailable" | "network";
interface SenseResponse { source: Source; generatedAt: string; district: SenseTotals | null; villages: SenseArea[]; viewer: Viewer }

const KEY_STORE = "sakhi_sense_key";
const KPIS = ["women", "active", "checkins", "periodSoon", "shortfall", "hbPending"] as const;
const box = "rounded-xl border border-plum-900/10 bg-white";

export default function SensePage() {
  const { t, currentMeta } = useLanguage();
  const [source, setSource] = useState<Source>("demo");
  const [range, setRange] = useState<Range>(30);
  const [area, setArea] = useState("");
  const [key, setKey] = useState("");
  const [draft, setDraft] = useState("");
  const [data, setData] = useState<SenseResponse | null>(null);
  const [error, setError] = useState<ErrorCode | null>(null);

  useEffect(() => { const k = localStorage.getItem(KEY_STORE) || ""; setKey(k); setDraft(k); }, []);

  // Live totals refresh every 10 seconds, so a check-in on a phone shows up here
  useEffect(() => {
    let current = true;
    const run = async () => {
      try {
        const res = await fetch(`/api/sense?source=${source}&range=${range}`, { cache: "no-store", headers: source === "live" && key ? { "x-sense-key": key } : {} });
        const json = await res.json();
        if (!current) return;
        if (!res.ok) { setError(json.error === "key" ? "key" : "unavailable"); setData(null); return; }
        setError(null); setData(json);
      } catch { if (current) setError("network"); }
    };
    run();
    const id = source === "live" ? setInterval(run, 10_000) : undefined;
    return () => { current = false; clearInterval(id); };
  }, [source, range, key]);

  const switchSource = (s: Source) => { setSource(s); setData(null); setError(null); setArea(""); };
  const villages = data?.villages ?? [];
  const selected = villages.find(v => v.name === area) || null;
  const view = selected?.totals ?? data?.district ?? null;
  const baseArea = source === "demo" ? t("sense.simulated") : data?.viewer.area ?? "";
  const areaName = selected?.name ?? baseArea;
  const sourceLabel = t(source === "demo" ? "sense.simulated" : "sense.live");
  const locale = currentMeta.bcp47;
  const updated = data ? t("sense.updated", { time: new Date(data.generatedAt).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" }) }) : "";
  const days = t("sense.days", { n: range });
  const now = new Date();
  const hour = now.getHours();
  const greeting = t(hour < 12 ? "header.goodMorning" : hour < 17 ? "header.goodAfternoon" : "header.goodEvening");
  const today = now.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" });
  const exportCsv = () => data?.district && downloadCsv(t, source, range, data.generatedAt, baseArea, data.district, villages);

  const weeks = view && data ? view.weekly.map((n, i) => ({
    week: new Date(Date.parse(data.generatedAt) - (view.weekly.length - 1 - i) * 7 * 864e5).toLocaleDateString(locale, { day: "numeric", month: "short", timeZone: "Asia/Kolkata" }),
    n,
  })) : [];
  const actions = view ? (villages.length && !selected ? villages : [{ name: areaName, totals: view }])
    .filter(v => v.totals.forecast.shortfallPads > 0)
    .sort((a, b) => b.totals.forecast.shortfallPads - a.totals.forecast.shortfallPads) : [];
  const tracked = view && view.women && view.tracksStock !== null ? `${Math.round((view.tracksStock / view.women) * 100)}%` : "<5";

  const kpiValue = (k: typeof KPIS[number], v: SenseTotals) => ({
    women: fmt(v.women), active: fmt(v.active.now), checkins: fmt(v.checkins.now), periodSoon: fmt(v.forecast.periodSoon),
    shortfall: v.forecast.shortfallPads.toLocaleString("en-IN"), hbPending: fmt(v.flaggedUntested),
  })[k];

  return (
    <div className="min-h-screen bg-cream text-plum-900">
      <header className="w-full max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-4 sm:pt-7 sm:pb-6 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-xs sm:text-sm text-ink-soft">
            <span className="h-2 w-2 shrink-0 rounded-full bg-lavender-500" aria-hidden="true" />
            <span className="font-semibold text-plum-900">SAKHI Sense</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{today}</span>
          </p>
          <h1 className="mt-1 text-xl sm:text-3xl font-semibold tracking-tight text-plum-900">
            {greeting}{data && <>, <span className="display-serif font-normal text-lavender-600">{data.viewer.org}</span></>}
          </h1>
        </div>
        <div className="flex items-center gap-2 sm:gap-3 shrink-0 print:hidden">
          <LanguageSelector variant="pill" />
          {data && <ProfileMenu viewer={data.viewer} area={areaName} source={sourceLabel} updated={updated} onExport={exportCsv} onPrint={() => window.print()} />}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <h2 className="text-lg font-semibold sm:text-xl">{areaName || t("sense.title")}</h2>
        <p className="mt-0.5 text-sm text-ink-soft">{t("sense.tagline")}</p>
        <p className="mt-1 hidden text-sm print:block">{data?.viewer.org} · {sourceLabel} · {days} · {updated}</p>

        <div className="mt-4 flex flex-wrap items-center gap-2 print:hidden">
          <Segment label={`${t("sense.simulated")} / ${t("sense.live")}`} value={source} onChange={switchSource}
            options={[{ value: "demo", label: t("sense.simulated") }, { value: "live", label: t("sense.live") }]} />
          <Segment label={t("sense.range")} value={range} onChange={setRange}
            options={RANGES.map(n => ({ value: n, label: t("sense.days", { n }) }))} />
          {villages.length > 0 && (
            <>
              <label className="sr-only" htmlFor="sense-area">{t("sense.area")}</label>
              <select id="sense-area" value={area} onChange={e => setArea(e.target.value)}
                className="min-h-[42px] rounded-lg border border-plum-900/15 bg-white px-3 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-lavender-500">
                <option value="">{t("sense.allAreas")}</option>
                {villages.map(v => <option key={v.name} value={v.name}>{v.name}</option>)}
              </select>
            </>
          )}
          <div className="flex gap-2 sm:ml-auto">
            <button type="button" disabled={!data?.district} onClick={exportCsv}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-plum-900/15 bg-white px-3 text-sm font-medium hover:bg-lavender-50 disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-lavender-500">
              <DownloadSimple size={16} aria-hidden />{t("sense.exportCsv")}
            </button>
            <button type="button" disabled={!view} onClick={() => window.print()}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-plum-900/15 bg-white px-3 text-sm font-medium hover:bg-lavender-50 disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-lavender-500">
              <Printer size={16} aria-hidden />{t("sense.print")}
            </button>
          </div>
        </div>

        {source === "live" && (
          <form className="mt-3 flex flex-wrap items-end gap-2 print:hidden"
            onSubmit={e => { e.preventDefault(); localStorage.setItem(KEY_STORE, draft); setKey(draft); }}>
            <label className="text-sm">
              <span className="block text-xs font-medium text-plum-700/80">{t("sense.accessKey")}</span>
              <input type="password" value={draft} onChange={e => setDraft(e.target.value)} autoComplete="off"
                className="mt-1 min-h-[42px] w-60 rounded-lg border border-plum-900/20 bg-white px-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-lavender-500" />
            </label>
            <button type="submit" className="min-h-[42px] rounded-lg bg-plum-900 px-4 text-sm font-semibold text-cream hover:bg-plum-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lavender-500">{t("sense.open")}</button>
          </form>
        )}

        {data && (
          <div className="mt-4 rounded-lg border border-lavender-200 bg-lavender-50 px-3 py-2 text-xs leading-relaxed text-plum-800">
            <p>{t(source === "demo" ? "sense.simulatedNote" : "sense.liveNote")}</p>
            <p className="mt-0.5 text-plum-700/80">
              {updated}{source === "live" && <> · {t("sense.refresh")}</>}{view && <> · {t("sense.quality", { p: tracked })}</>}
            </p>
          </div>
        )}

        {selected && (
          <p className="mt-3 flex flex-wrap items-center gap-2 text-sm print:hidden">
            {t("sense.filtered", { area: selected.name })}
            <button type="button" onClick={() => setArea("")} className="min-h-[36px] rounded-lg px-2 font-semibold text-lavender-600 underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-lavender-500">{t("sense.clear")}</button>
          </p>
        )}

        {error && (
          <p role="alert" className="mt-4 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
            <WarningCircle size={18} aria-hidden />{t(error === "key" ? "sense.keyError" : error === "network" ? "sense.network" : "sense.unavailable")}
          </p>
        )}

        {!data && !error && (
          <div aria-busy="true" className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            <span className="sr-only">{t("sense.loading")}</span>
            {KPIS.map(k => <div key={k} className={`${box} h-24 animate-pulse`} />)}
          </div>
        )}

        {data && !view && <p className={`${box} mt-4 p-5 text-sm`}>{t("sense.tooFew")}</p>}

        {view && (
          <>
            <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
              {KPIS.map(k => (
                <Kpi key={k} label={t(`sense.kpi.${k}`)} value={kpiValue(k, view)} info={t(`sense.def.${k}`)} infoLabel={t(`sense.kpi.${k}`)}
                  alert={k === "shortfall" && view.forecast.shortfallPads > 0}>
                  {(k === "active" || k === "checkins") && (
                    <Delta value={view[k]} vs={t("sense.vsPrev", { n: range })} same={t("sense.noChange")} />
                  )}
                </Kpi>
              ))}
            </div>

            <div className="mt-3 grid gap-3 lg:grid-cols-3">
              <Card title={t("sense.actionTitle")} info={t("sense.def.shortfall")}>
                {actions.length === 0 ? <p className="text-sm text-plum-700/80">{t("sense.actionEmpty")}</p> : (
                  <ol className="divide-y divide-plum-900/5">
                    {actions.slice(0, 5).map(v => (
                      <li key={v.name} className="flex items-center justify-between gap-3 py-2 text-sm">
                        <span className="font-medium">{v.name}</span>
                        <span className="text-right text-xs text-rose-700">
                          {t("sense.actionRow", { n: fmt(v.totals.forecast.runOut), pads: v.totals.forecast.shortfallPads.toLocaleString("en-IN") })}
                        </span>
                      </li>
                    ))}
                  </ol>
                )}
              </Card>

              <Card title={t("sense.trendTitle")} sub={t("sense.trendSub")} info={t("sense.def.checkins")} className="lg:col-span-2">
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={weeks} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                      <CartesianGrid stroke={C.grid} vertical={false} />
                      <XAxis dataKey="week" tick={{ fontSize: 11, fill: C.plum }} tickLine={false} axisLine={false} interval="preserveStartEnd" minTickGap={16} />
                      <YAxis tick={{ fontSize: 11, fill: C.plum }} tickLine={false} axisLine={false} allowDecimals={false} />
                      <Tooltip formatter={(n) => [Number(n).toLocaleString("en-IN"), t("sense.kpi.checkins")]} />
                      <Line type="monotone" dataKey="n" stroke={C.lav} strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} isAnimationActive={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card title={t("sense.supplyTitle")} info={t("sense.def.shortfall")}>
                <Bars total={view.women} rows={([["ok", C.green], ["low", C.amber], ["out", C.pink], ["reusable", C.lav], ["untracked", C.grey]] as const)
                  .map(([k, color]) => ({ label: t(`sense.supply.${k}`), value: view.supply[k], color }))} />
              </Card>

              <Card title={t("sense.productTitle")}>
                <Bars total={view.women} rows={(["pad", "cloth", "cup", "tampon", "period_underwear", "unknown"] as const)
                  .map(k => ({ label: t(`sense.products.${k}`), value: view.products[k], color: k === "unknown" ? C.grey : C.lav }))} />
              </Card>

              <Card title={t("sense.healthTitle")} info={t("sense.healthDef")}>
                <Bars total={view.flagged} rows={[
                  { label: t("sense.health.flagged"), value: view.flagged, color: C.plum },
                  { label: t("sense.health.tested"), value: view.flaggedTested, color: C.lav },
                  { label: t("sense.health.pending"), value: view.flaggedUntested, color: C.amber },
                  { label: t("sense.health.low"), value: view.anaemia.low, color: C.pink },
                ]} />
              </Card>

              {villages.length > 0 && (
                <Card title={t("sense.shortfallChart")} info={t("sense.def.shortfall")} className="lg:col-span-2">
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={villages.map(v => ({ name: v.name, pads: v.totals.forecast.shortfallPads }))} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                        <CartesianGrid stroke={C.grid} vertical={false} />
                        <XAxis dataKey="name" tick={{ fontSize: 11, fill: C.plum }} tickLine={false} axisLine={false} />
                        <YAxis tick={{ fontSize: 11, fill: C.plum }} tickLine={false} axisLine={false} allowDecimals={false} />
                        <Tooltip formatter={(n) => [Number(n).toLocaleString("en-IN"), t("sense.table.short")]} cursor={{ fill: C.grid }} />
                        <Bar dataKey="pads" radius={[4, 4, 0, 0]} isAnimationActive={false} onClick={(d: any) => setArea(d?.name === area ? "" : d?.name ?? "")}>
                          {villages.map(v => <Cell key={v.name} cursor="pointer" fill={!area || v.name === area ? C.pink : C.lavLt} />)}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              )}

              <Card title={t("sense.literacyTitle")} info={t("sense.literacyDef")}>
                {view.literacy ? (
                  <Bars total={100} rows={[
                    { label: t("sense.literacyBefore"), value: view.literacy.before, color: C.lavLt },
                    { label: t("sense.literacyAfter"), value: view.literacy.after, color: C.lav },
                  ]} />
                ) : <p className="text-sm text-plum-700/80">{t("sense.literacyPending")}</p>}
              </Card>
            </div>

            {villages.length > 0 && (
              <Card title={t("sense.tableTitle")} sub={t("sense.tableHint")} className="mt-3">
                <VillageTable villages={villages} selected={area} onSelect={setArea} />
              </Card>
            )}

            <p className="mt-4 max-w-3xl text-xs leading-relaxed text-plum-700/80">{t("sense.privacy")}</p>
          </>
        )}
      </main>
    </div>
  );
}
