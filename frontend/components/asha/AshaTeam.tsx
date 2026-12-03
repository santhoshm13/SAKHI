"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Trash, UserPlus } from "@phosphor-icons/react";
import { useLanguage } from "@/context/LanguageContext";
import LanguageSelector from "@/components/LanguageSelector";
import { btnOutline, btnPrimary, card, input } from "@/components/admin/ui";
import type { AshaAccount } from "@/lib/asha";

/** Organisation staff add their ASHA workers and hand out each one's code. */
export function AshaTeam() {
  const { t } = useLanguage();
  const [ashas, setAshas] = useState<AshaAccount[] | null>(null);
  const [org, setOrg] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const send = useCallback(async (init?: RequestInit, url = "/api/asha/team") => {
    setBusy(Boolean(init)); setError(null);
    try {
      const res = await fetch(url, { cache: "no-store", ...init });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(res.status === 401 || res.status === 403 ? t("asha.team.noAccess") : json.error || t("asha.her.saveError"));
        return false;
      }
      setAshas(json.ashas);
      if (json.org) setOrg(json.org);
      return true;
    } catch { setError(t("asha.her.saveError")); return false; }
    finally { setBusy(false); }
  }, [t]);
  useEffect(() => { send(); }, [send]);

  const add = async (form: HTMLFormElement) => {
    const body = Object.fromEntries(new FormData(form));
    if (await send({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })) form.reset();
  };
  const remove = (a: AshaAccount) => {
    if (confirm(t("asha.team.removeConfirm", { name: a.name }))) send({ method: "DELETE" }, `/api/asha/team?email=${encodeURIComponent(a.email)}`);
  };

  return (
    <div className="min-h-[100dvh] bg-cream text-plum-900">
      <header className="border-b border-plum-900/10 bg-cream/95">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3 sm:px-6">
          <a href="/sense" className={btnOutline}><ArrowLeft size={16} aria-hidden /> {t("asha.team.back")}</a>
          <div className="ml-auto"><LanguageSelector /></div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl space-y-4 px-4 pt-5 pb-16 sm:px-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t("asha.team.title")}</h1>
          {org && <p className="text-sm text-plum-900/60">{org}</p>}
          <p className="mt-1 max-w-2xl text-sm text-plum-900/70">{t("asha.team.intro")}</p>
        </div>

        <form className={`${card} grid gap-3 p-4 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end`} onSubmit={e => { e.preventDefault(); add(e.currentTarget); }}>
          <label className="text-sm font-medium">{t("asha.team.name")}<input name="name" required minLength={2} maxLength={80} className={input} /></label>
          <label className="text-sm font-medium">{t("asha.team.email")}<input name="email" type="email" required className={input} /></label>
          <label className="text-sm font-medium">{t("asha.team.village")}<input name="village" required minLength={2} maxLength={80} className={input} /></label>
          <button type="submit" disabled={busy} className={btnPrimary}><UserPlus size={16} aria-hidden /> {t("asha.team.add")}</button>
        </form>
        {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}

        {ashas && (ashas.length === 0 ? <p className={`${card} p-5 text-sm`}>{t("asha.team.empty")}</p> : (
          <div className={`${card} overflow-x-auto`}>
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-plum-900/60">
                <tr><th className="px-4 py-2 font-medium">{t("asha.team.name")}</th><th className="px-4 py-2 font-medium">{t("asha.team.village")}</th><th className="px-4 py-2 font-medium">{t("asha.team.code")}</th><th className="px-4 py-2"><span className="sr-only">{t("asha.team.remove")}</span></th></tr>
              </thead>
              <tbody className="divide-y divide-plum-900/5">
                {ashas.map(a => (
                  <tr key={a.email}>
                    <td className="px-4 py-2"><span className="font-medium">{a.name}</span><span className="block text-xs text-plum-900/55">{a.email}</span></td>
                    <td className="px-4 py-2">{a.village}</td>
                    <td className="px-4 py-2 font-mono text-base font-semibold tracking-[0.2em]">{a.code}</td>
                    <td className="px-4 py-2 text-right">
                      <button type="button" onClick={() => remove(a)} disabled={busy} className={btnOutline} aria-label={`${t("asha.team.remove")}: ${a.name}`}><Trash size={16} aria-hidden /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </main>
    </div>
  );
}
