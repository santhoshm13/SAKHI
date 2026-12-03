"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Trash, WarningCircle } from "@phosphor-icons/react";
import type { SenseAccount } from "@/lib/senseAccess";
import { sakhiSignOut } from "@/lib/clientSignOut";

interface AdminUser { email: string; name: string | null; provider: string | null; joined: string | null; lastActive: string | null; checkins: number; her: boolean; mom: boolean }
interface AdminData { me: string; users: AdminUser[]; guests: number; orgs: SenseAccount[]; generatedAt: string }

const DAY = 864e5;
const date = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }) : "–");
const card = "rounded-xl border border-plum-900/10 bg-white";
const input = "mt-1 min-h-[42px] w-full rounded-lg border border-plum-900/20 bg-white px-3 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-lavender-500";

/** The master admin panel. The /admin page only renders it for master admins. */
export function AdminPanel() {
  const [data, setData] = useState<AdminData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/admin", { cache: "no-store" }).then(async res => {
      const json = await res.json().catch(() => ({}));
      if (res.ok) setData(json);
      else setError(res.status === 401 ? "signin" : res.status === 403 ? "forbidden" : "unavailable");
    }).catch(() => setError("unavailable"));
  }, []);

  const save = async (init: RequestInit, url = "/api/admin") => {
    setBusy(true); setFormError(null);
    try {
      const res = await fetch(url, init);
      const json = await res.json().catch(() => ({}));
      if (!res.ok) { setFormError(json.error || "Could not save. Try again."); return false; }
      setData(d => d && { ...d, orgs: json.orgs });
      return true;
    } catch { setFormError("Could not reach SAKHI. Check the connection."); return false; }
    finally { setBusy(false); }
  };

  const add = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const body = Object.fromEntries(new FormData(form));
    if (await save({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })) form.reset();
  };
  const remove = (email: string) => {
    if (confirm(`Remove ${email}? They will lose access to SAKHI Sense.`)) save({ method: "DELETE" }, `/api/admin?email=${encodeURIComponent(email)}`);
  };

  const now = Date.now();
  const users = data?.users ?? [];
  const within = (iso: string | null, days: number) => Boolean(iso && now - Date.parse(iso) < days * DAY);
  const stats: [string, number][] = [
    ["Accounts", users.length],
    ["New in 7 days", users.filter(u => within(u.joined, 7)).length],
    ["Finished onboarding", users.filter(u => u.her || u.mom).length],
    ["Active in 30 days", users.filter(u => within(u.lastActive, 30)).length],
    ["Guest visitors", data?.guests ?? 0],
  ];
  const hour = new Date().getHours();

  return (
    <div className="min-h-[100dvh] bg-cream text-plum-900">
      <header className="mx-auto w-full max-w-7xl px-4 pt-5 pb-4 sm:px-6 sm:pt-7 sm:pb-6">
        <p className="flex items-center gap-2 text-xs text-ink-soft sm:text-sm">
          <span className="h-2 w-2 shrink-0 rounded-full bg-blush-500" aria-hidden />
          <span className="font-semibold text-plum-900">SAKHI master admin</span>
          <span aria-hidden>·</span>
          <a href="/sense" className="underline underline-offset-4 hover:text-plum-900">Open Sense</a>
          <span aria-hidden>·</span>
          <button type="button" onClick={() => sakhiSignOut({ signedIn: true })} className="underline underline-offset-4 hover:text-plum-900">Sign out</button>
        </p>
        <h1 className="mt-1 text-xl font-semibold tracking-tight sm:text-3xl">
          {hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"}
          {data && <>, <span className="display-serif font-normal text-lavender-600">{data.me}</span></>}
        </h1>
      </header>

      <main className="mx-auto max-w-7xl space-y-4 px-4 pb-16 sm:px-6">
        {error && (
          <p role="alert" className="flex flex-wrap items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
            <WarningCircle size={18} aria-hidden />
            {error === "signin" ? "Sign in with a master admin account." : error === "forbidden" ? "This account is not a SAKHI master admin." : "The admin panel is unavailable right now."}
            {error === "signin" && <a href="/login?callbackUrl=/admin" className="ml-auto rounded-lg bg-plum-900 px-3 py-1.5 font-semibold text-cream">Sign in</a>}
          </p>
        )}
        {!data && !error && <div aria-busy="true" className={`${card} h-24 animate-pulse`}><span className="sr-only">Loading…</span></div>}

        {data && (
          <>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
              {stats.map(([label, n]) => (
                <div key={label} className={`${card} px-4 py-3`}>
                  <p className="text-xs font-medium text-plum-700/80">{label}</p>
                  <p className="mt-1 text-2xl font-semibold tabular-nums">{n.toLocaleString("en-IN")}</p>
                </div>
              ))}
            </div>

            <section className={`${card} p-4 md:p-5`}>
              <h2 className="text-sm font-semibold">Organisation logins for SAKHI Sense</h2>
              <p className="mt-0.5 text-xs text-plum-700/70">Staff sign in to /sense with this email, using Google or email and password. Add one row per staff member.</p>
              <form onSubmit={add} className="mt-3 grid gap-2 md:grid-cols-[1fr_1fr_1fr_auto] md:items-end">
                <label className="text-xs font-medium text-plum-700/80">Organisation<input name="org" required minLength={2} maxLength={100} className={input} placeholder="Sneha Foundation" /></label>
                <label className="text-xs font-medium text-plum-700/80">Area<input name="area" required minLength={2} maxLength={100} className={input} placeholder="Khordha district" /></label>
                <label className="text-xs font-medium text-plum-700/80">Staff email<input name="email" type="email" required className={input} placeholder="coordinator@ngo.org" /></label>
                <button disabled={busy} className="min-h-[42px] rounded-lg bg-plum-900 px-4 text-sm font-semibold text-cream hover:bg-plum-800 disabled:opacity-60">Add login</button>
              </form>
              {formError && <p role="alert" className="mt-2 text-sm text-rose-700">{formError}</p>}
              {data.orgs.length === 0 ? <p className="mt-4 text-sm text-plum-700/80">No organisation logins yet.</p> : (
                <div className="-mx-4 mt-4 overflow-x-auto md:mx-0">
                  <table className="w-full min-w-[560px] text-sm">
                    <thead><tr className="border-b border-plum-900/10 text-left text-xs text-plum-700/80">
                      <th className="px-4 py-2 font-medium md:pl-0">Organisation</th><th className="px-2 py-2 font-medium">Area</th><th className="px-2 py-2 font-medium">Email</th><th className="px-2 py-2 font-medium">Added</th><th className="px-2 py-2"><span className="sr-only">Remove</span></th>
                    </tr></thead>
                    <tbody>
                      {data.orgs.map(o => (
                        <tr key={o.email} className="border-b border-plum-900/5">
                          <td className="px-4 py-1.5 font-medium md:pl-0">{o.org}</td><td className="px-2">{o.area}</td><td className="px-2">{o.email}</td><td className="px-2 text-plum-700/80">{date(o.createdAt)}</td>
                          <td className="px-2 text-right">
                            <button type="button" disabled={busy} onClick={() => remove(o.email)} aria-label={`Remove ${o.email}`}
                              className="grid h-9 w-9 place-items-center rounded-lg text-rose-700 hover:bg-rose-50 disabled:opacity-60"><Trash size={16} aria-hidden /></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className={`${card} p-4 md:p-5`}>
              <h2 className="text-sm font-semibold">Users and engagement</h2>
              <p className="mt-0.5 text-xs text-plum-700/70">Account details and activity counts only. No health data is shown here.</p>
              <div className="-mx-4 mt-3 overflow-x-auto md:mx-0">
                <table className="w-full min-w-[760px] text-sm">
                  <thead><tr className="border-b border-plum-900/10 text-left text-xs text-plum-700/80">
                    {["Name", "Email", "Sign-in", "Joined", "Last active", "Check-ins", "Modes"].map((h, i) => <th key={h} className={`py-2 font-medium ${i ? "px-2" : "px-4 md:pl-0"} ${h === "Check-ins" ? "text-right" : ""}`}>{h}</th>)}
                  </tr></thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.email} className="border-b border-plum-900/5">
                        <td className="px-4 py-1.5 font-medium md:pl-0">{u.name || "–"}</td>
                        <td className="px-2">{u.email}</td>
                        <td className="px-2 capitalize">{u.provider || "–"}</td>
                        <td className="px-2">{date(u.joined)}</td>
                        <td className={`px-2 ${within(u.lastActive, 30) ? "" : "text-plum-700/60"}`}>{date(u.lastActive)}</td>
                        <td className="px-2 text-right tabular-nums">{u.checkins}</td>
                        <td className="px-2">{[u.her && "Her", u.mom && "Mom"].filter(Boolean).join(", ") || "Not set up"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
