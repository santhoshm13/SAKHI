"use client";

import { useCallback, useEffect, useState } from "react";
import { Basket, CheckCircle, EyeSlash, Eye, HandHeart } from "@phosphor-icons/react";
import { useLanguage } from "@/context/LanguageContext";
import { formatLocalizedDate } from "@/lib/formatDate";
import { panelCard } from "@/components/her/HerPanels";

interface Req { id: string; at: string; deliveredAt: string | null }
interface LinkView { link: { code: string; shareName: boolean; joinedAt: string; requests: Req[]; open: boolean } | null; asha: { name: string; village: string; org: string } | null }

const btn = "min-h-[44px] rounded-full px-5 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lavender-500 disabled:opacity-60";
const primary = `${btn} bg-plum-900 text-cream hover:bg-plum-800`;

/** Her link to her ASHA worker: join with a code, choose what she sees, ask for pads. */
export default function MyAshaCard({ className = "" }: { className?: string }) {
  const { t, language } = useLanguage();
  const [data, setData] = useState<LinkView | null>(null);
  const [status, setStatus] = useState<"loading" | "signin" | "ready" | "error">("loading");
  const [code, setCode] = useState("");
  const [share, setShare] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const call = useCallback(async (method: string, body?: object) => {
    setBusy(method !== "GET"); setMessage(null);
    try {
      const res = await fetch("/api/asha/link", { method, cache: "no-store", headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
      const json = await res.json().catch(() => ({}));
      if (res.status === 401) { setStatus("signin"); return; }
      if (!res.ok) { setMessage(json.error === "badCode" ? t("asha.her.badCode") : t("asha.her.saveError")); if (method === "GET") setStatus("error"); return; }
      setData(json); setStatus("ready");
    } catch { setMessage(t("asha.her.saveError")); if (method === "GET") setStatus("error"); }
    finally { setBusy(false); }
  }, [t]);

  useEffect(() => { call("GET"); }, [call]);

  const day = (iso: string) => formatLocalizedDate(iso, language, { day: "numeric", month: "short" });
  const link = data?.link;
  const asha = data?.asha;
  const last = link?.requests[link.requests.length - 1];

  return (
    <section className={`${panelCard} ${className}`} aria-labelledby="asha-title">
      <h3 id="asha-title" className="flex items-center gap-2 text-xl font-semibold tracking-tight text-plum-900">
        <HandHeart weight="duotone" className="h-5 w-5" aria-hidden="true" /> {t("asha.her.title")}
      </h3>

      {status === "signin" && <p className="mt-2 text-sm text-plum-900/70">{t("asha.her.signin")}</p>}
      {status === "error" && <p role="alert" className="mt-2 text-sm text-rose-700">{message}</p>}

      {status === "ready" && !link && (
        <form className="mt-2 space-y-4" onSubmit={e => { e.preventDefault(); call("PUT", { code, shareName: share }); }}>
          <p className="text-sm text-plum-900/70">{t("asha.her.intro")}</p>
          <div>
            <label htmlFor="asha-code" className="text-sm font-medium text-plum-900">{t("asha.her.codeLabel")}</label>
            <input id="asha-code" value={code} onChange={e => setCode(e.target.value)} autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={10}
              placeholder={t("asha.her.codePlaceholder")} aria-describedby={message ? "asha-msg" : undefined}
              className="mt-1 block min-h-[44px] w-full max-w-xs rounded-xl border border-plum-900/15 bg-white px-4 font-mono text-lg uppercase tracking-[0.2em] text-plum-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lavender-500" />
          </div>
          <label className="flex max-w-xl items-start gap-3 text-sm text-plum-900">
            <input type="checkbox" checked={share} onChange={e => setShare(e.target.checked)} className="mt-0.5 h-5 w-5 accent-plum-900" />
            <span>{t("asha.her.shareLabel")}<span className="mt-0.5 block text-xs text-plum-900/60">{t("asha.her.shareHelp")}</span></span>
          </label>
          <button type="submit" disabled={busy || code.trim().length < 6} className={primary}>{t("asha.her.join")}</button>
          {message && <p id="asha-msg" role="alert" className="text-sm text-rose-700">{message}</p>}
        </form>
      )}

      {status === "ready" && link && asha && (
        <div className="mt-2 space-y-5">
          <p className="text-sm text-plum-900/80">{t("asha.her.linked", { name: asha.name, village: asha.village })}</p>

          <div className="rounded-2xl bg-lavender-50 p-4">
            {link.open && last ? (
              <p className="flex items-start gap-2 text-sm text-plum-900" aria-live="polite"><Basket className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> {t("asha.her.asked", { date: day(last.at), name: asha.name })}</p>
            ) : (
              <>
                {last?.deliveredAt && <p className="mb-3 flex items-start gap-2 text-sm text-emerald-700" aria-live="polite"><CheckCircle weight="fill" className="mt-0.5 h-4 w-4 shrink-0" aria-hidden /> {t("asha.her.delivered", { date: day(last.deliveredAt), name: asha.name })}</p>}
                <button type="button" disabled={busy} onClick={() => call("POST")} className={primary}>{t("asha.her.askPads")}</button>
                {!link.shareName && <p className="mt-2 text-xs text-plum-900/60">{t("asha.her.askNote", { name: asha.name })}</p>}
              </>
            )}
          </div>

          <div>
            <h4 className="text-sm font-semibold text-plum-900">{t("asha.her.seesTitle", { name: asha.name })}</h4>
            <ul className="mt-2 space-y-1.5 text-sm text-plum-900/80">
              <li className="flex gap-2"><Eye className="mt-0.5 h-4 w-4 shrink-0 text-plum-900/60" aria-hidden /> {t(link.shareName ? "asha.her.seesName" : "asha.her.seesNoName")}</li>
              <li className="flex gap-2"><Eye className="mt-0.5 h-4 w-4 shrink-0 text-plum-900/60" aria-hidden /> {t("asha.her.seesActions")}</li>
              <li className="flex gap-2"><EyeSlash className="mt-0.5 h-4 w-4 shrink-0 text-plum-900/60" aria-hidden /> {t("asha.her.seesNever")}</li>
            </ul>
            <label className="mt-3 flex max-w-xl items-start gap-3 text-sm text-plum-900">
              <input type="checkbox" checked={link.shareName} disabled={busy} onChange={e => call("PATCH", { shareName: e.target.checked })} className="mt-0.5 h-5 w-5 accent-plum-900" />
              <span>{t("asha.her.shareLabel")}</span>
            </label>
          </div>

          <button type="button" disabled={busy} onClick={() => { if (confirm(t("asha.her.leaveConfirm"))) call("DELETE"); }}
            className="text-sm font-medium text-plum-900/60 underline underline-offset-4 hover:text-plum-900 min-h-[44px]">
            {t("asha.her.leave")}
          </button>
          {message && <p role="alert" className="text-sm text-rose-700">{message}</p>}
        </div>
      )}
    </section>
  );
}
