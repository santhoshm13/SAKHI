"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowClockwise, Basket, CheckCircle, Drop, Moon, Package, SignOut, Syringe } from "@phosphor-icons/react";
import { useLanguage } from "@/context/LanguageContext";
import LanguageSelector from "@/components/LanguageSelector";
import { sakhiSignOut } from "@/lib/clientSignOut";
import { btnOutline, card } from "@/components/admin/ui";
import type { Reason, TodayItem, TodayView } from "@/lib/asha";

interface Data { asha: { name: string; village: string; org: string; code: string; email: string }; today: TodayView }
type ErrorCode = "signin" | "noAccess" | "unavailable";

const ICON: Record<Reason, typeof Basket> = { request: Basket, pads: Drop, hb: Syringe, quiet: Moon };
const TONE: Record<Reason, string> = { request: "bg-rose-50 text-rose-700", pads: "bg-amber-50 text-amber-700", hb: "bg-lavender-50 text-lavender-600", quiet: "bg-plum-900/5 text-plum-900/70" };

/** The ASHA worker's list: who to visit today, what to carry, and her month so far. */
export function AshaToday() {
  const { t } = useLanguage();
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<ErrorCode | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/asha/today", { cache: "no-store" });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) { setError(res.status === 401 ? "signin" : res.status === 403 ? "noAccess" : "unavailable"); return; }
      setData(json); setError(null);
    } catch { setError("unavailable"); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const markDone = async (id: string) => {
    setBusy(id);
    try {
      const res = await fetch("/api/asha/today", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
      const json = await res.json().catch(() => ({}));
      if (res.ok) setData(d => d && { ...d, today: json.today });
      else await load();
    } catch { setError("unavailable"); }
    finally { setBusy(null); }
  };

  const today = data?.today;
  const reasonText = (i: TodayItem) => i.reason === "quiet" ? t("asha.today.reason.quiet", { n: i.quietDays ?? 0 }) : t(`asha.today.reason.${i.reason}`);
  const hidden = today ? today.privateCounts.request + today.privateCounts.pads + today.privateCounts.hb + today.privateCounts.quiet : 0;

  return (
    <div className="min-h-[100dvh] bg-cream text-plum-900">
      <header className="sticky top-0 z-40 border-b border-plum-900/10 bg-cream/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-2 px-4 py-3">
          <span className="display-serif text-2xl leading-none">Sakhi</span>
          <span className="rounded-full bg-blush-100 px-2 py-0.5 text-xs font-semibold">ASHA</span>
          <div className="ml-auto flex items-center gap-2">
            <LanguageSelector />
            <button type="button" onClick={load} className={btnOutline} aria-label={t("asha.today.refresh")}><ArrowClockwise size={16} aria-hidden /></button>
            <button type="button" onClick={() => sakhiSignOut({ signedIn: true })} className={btnOutline} aria-label={t("header.signOut")}><SignOut size={16} aria-hidden /></button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-4 px-4 pt-5 pb-16">
        {error && <p role="alert" className={`${card} p-5 text-sm`}>{t(`asha.today.${error}`)}</p>}

        {data && today && (
          <>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">{t("asha.today.hello", { name: data.asha.name })}</h1>
              <p className="mt-1 text-sm text-plum-900/70">{data.asha.village} · {t("asha.today.women", { n: today.women })}</p>
              <p className="mt-2 inline-block rounded-lg bg-white px-3 py-2 text-sm">{t("asha.today.codeCard")} <span className="font-mono text-base font-semibold tracking-[0.2em]">{data.asha.code}</span></p>
            </div>

            <section aria-labelledby="carry-title" className={`${card} p-4`}>
              <h2 id="carry-title" className="text-sm font-semibold uppercase tracking-wide text-plum-900/60">{t("asha.today.carryTitle")}</h2>
              <div className="mt-2 grid grid-cols-2 gap-3">
                <p className="flex items-center gap-3"><Package size={28} className="text-rose-600" aria-hidden /><span><span className="block text-3xl font-semibold tabular-nums">{today.carry.packs}</span><span className="text-sm text-plum-900/70">{t("asha.today.carryPacks")}</span></span></p>
                <p className="flex items-center gap-3"><Syringe size={28} className="text-lavender-600" aria-hidden /><span><span className="block text-3xl font-semibold tabular-nums">{today.carry.hbSlips}</span><span className="text-sm text-plum-900/70">{t("asha.today.carryHb")}</span></span></p>
              </div>
            </section>

            <section aria-labelledby="visits-title">
              <h2 id="visits-title" className="mb-2 text-lg font-semibold">{t("asha.today.listTitle")} <span className="tabular-nums text-plum-900/50">{today.items.length}</span></h2>
              {today.items.length === 0 ? <p className={`${card} p-5 text-sm`}>{t("asha.today.empty")}</p> : (
                <ul className="space-y-2">
                  {today.items.map(i => {
                    const Icon = ICON[i.reason];
                    return (
                      <li key={i.id} className={`${card} flex items-center gap-3 p-3`}>
                        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${TONE[i.reason]}`}><Icon size={22} aria-hidden /></span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold">{i.name ?? t("asha.today.noName")}</p>
                          <p className="text-sm text-plum-900/70">{reasonText(i)}{i.packs ? ` · ${t("asha.today.packs", { n: i.packs })}` : ""}</p>
                        </div>
                        <button type="button" disabled={busy === i.id} onClick={() => markDone(i.id)}
                          className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full bg-plum-900 px-4 text-sm font-semibold text-cream hover:bg-plum-800 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lavender-500">
                          <CheckCircle size={18} aria-hidden /> {t("asha.today.done")}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
              {hidden > 0 && (
                <p className="mt-3 text-sm text-plum-900/70">
                  {t("asha.today.private", { pads: today.privateCounts.pads, hb: today.privateCounts.hb, quiet: today.privateCounts.quiet })}
                </p>
              )}
            </section>

            <section aria-labelledby="month-title" className={`${card} p-4`}>
              <h2 id="month-title" className="text-sm font-semibold uppercase tracking-wide text-plum-900/60">{t("asha.today.monthTitle")}</h2>
              <dl className="mt-2 grid grid-cols-3 gap-3 text-center">
                {([["monthVisits", today.month.visits], ["monthPacks", today.month.packs], ["monthHb", today.month.hb]] as const).map(([k, n]) => (
                  <div key={k} className="flex flex-col-reverse"><dt className="text-xs text-plum-900/70">{t(`asha.today.${k}`)}</dt><dd className="text-2xl font-semibold tabular-nums">{n}</dd></div>
                ))}
              </dl>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
