"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowClockwise, ArrowRight, Buildings, ChartBar, Eye, SignOut, Users, WarningCircle } from "@phosphor-icons/react";
import type { SenseAccount } from "@/lib/senseAccess";
import { sakhiSignOut } from "@/lib/clientSignOut";
import { AdminOrgs } from "./AdminOrgs";
import { AdminUsers } from "./AdminUsers";
import { btnOutline, btnPrimary, card, date, within, type AdminUser } from "./ui";

interface AdminData { me: string; users: AdminUser[]; guests: number; orgs: SenseAccount[]; generatedAt: string }

const TABS = [["overview", "Overview"], ["organisations", "Organisations"], ["users", "Users"]] as const;
type Tab = (typeof TABS)[number][0];
const isTab = (h: string): h is Tab => TABS.some(([k]) => k === h);

/** The master admin panel. The /admin page only renders it for master admins. */
export function AdminPanel() {
  const [data, setData] = useState<AdminData | null>(null);
  const [error, setError] = useState<"session" | "unavailable" | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState<Tab>("overview");

  // The tab lives in the URL hash, so the browser back button moves between sections
  useEffect(() => {
    const sync = () => { const h = location.hash.slice(1); setTab(isTab(h) ? h : "overview"); };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  const go = (t: Tab, focusId?: string) => {
    location.hash = t;
    if (focusId) setTimeout(() => document.getElementById(focusId)?.focus(), 50);
  };

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin", { cache: "no-store" });
      if (res.ok) { setData(await res.json()); setError(null); }
      else setError(res.status === 404 ? "session" : "unavailable");
    } catch { setError("unavailable"); }
  }, []);
  useEffect(() => { load(); }, [load]);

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
  const add = (body: Record<string, FormDataEntryValue>) =>
    save({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const remove = (email: string) => {
    if (confirm(`Remove ${email}? They will lose access to SAKHI Sense.`)) save({ method: "DELETE" }, `/api/admin?email=${encodeURIComponent(email)}`);
  };

  const users = data?.users ?? [];
  const orgs = data?.orgs ?? [];
  const active = users.filter(u => within(u.lastActive, 30)).length;
  const stats: [string, number][] = [
    ["Accounts", users.length],
    ["New in 7 days", users.filter(u => within(u.joined, 7)).length],
    ["Finished onboarding", users.filter(u => u.her || u.mom).length],
    ["Active in 30 days", active],
    ["Guest visitors", data?.guests ?? 0],
  ];
  const now = new Date();
  const hour = now.getHours();
  const tabButton = (key: Tab, label: string) => (
    <button key={key} type="button" role="tab" aria-selected={tab === key} aria-controls="admin-section" onClick={() => go(key)}
      className={`min-h-[40px] shrink-0 rounded-full px-4 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lavender-500 ${tab === key ? "bg-plum-900 text-cream" : "text-plum-900 hover:bg-plum-900/5"}`}>
      {label}
      {key === "organisations" && data && <span className="ml-1.5 tabular-nums opacity-70">{orgs.length}</span>}
      {key === "users" && data && <span className="ml-1.5 tabular-nums opacity-70">{users.length}</span>}
    </button>
  );

  return (
    <div className="min-h-[100dvh] bg-cream text-plum-900">
      <header className="sticky top-0 z-40 border-b border-plum-900/10 bg-cream/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
          <a href="#overview" className="flex items-center gap-2 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-lavender-500">
            <span className="display-serif text-2xl leading-none">Sakhi</span>
            <span className="rounded-full bg-blush-100 px-2 py-0.5 text-xs font-semibold">Admin</span>
          </a>
          <nav role="tablist" aria-label="Admin sections" className="ml-4 hidden gap-1 md:flex">
            {TABS.map(([k, l]) => tabButton(k, l))}
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <a href="/sense" className={btnPrimary} aria-label="Open SAKHI Sense"><ChartBar size={16} aria-hidden /><span className="hidden sm:inline">Open Sense</span></a>
            <a href="/sense-demo" className={btnOutline} aria-label="Open the Sense demo"><Eye size={16} aria-hidden /><span className="hidden sm:inline">Demo</span></a>
            <button type="button" onClick={() => sakhiSignOut({ signedIn: true })} className={btnOutline} aria-label="Sign out">
              <SignOut size={16} aria-hidden /><span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
        <nav role="tablist" aria-label="Admin sections" className="flex gap-1 overflow-x-auto px-4 pb-2 md:hidden">
          {TABS.map(([k, l]) => tabButton(k, l))}
        </nav>
      </header>

      <main id="admin-section" className="mx-auto max-w-7xl space-y-4 px-4 pt-5 pb-16 sm:px-6 sm:pt-7">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm text-ink-soft">{now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</p>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              {hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"}
              {data && <>, <span className="display-serif font-normal text-lavender-600">{data.me}</span></>}
            </h1>
          </div>
          {data && (
            <button type="button" onClick={load} className={btnOutline}>
              <ArrowClockwise size={16} aria-hidden /> Refresh
              <span className="text-ink-soft">· {new Date(data.generatedAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" })}</span>
            </button>
          )}
        </div>

        {error && (
          <p role="alert" className="flex flex-wrap items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">
            <WarningCircle size={18} aria-hidden />
            {error === "session" ? "Your session has ended. Sign in again to continue." : "The admin panel is unavailable right now."}
            {error === "session"
              ? <a href="/login?callbackUrl=/admin" className={`${btnPrimary} ml-auto`}>Sign in</a>
              : <button type="button" onClick={load} className={`${btnOutline} ml-auto`}>Try again</button>}
          </p>
        )}
        {!data && !error && <div aria-busy="true" className={`${card} h-28 animate-pulse`}><span className="sr-only">Loading…</span></div>}

        {data && tab === "overview" && (
          <>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
              {stats.map(([label, n]) => (
                <div key={label} className={`${card} px-4 py-3`}>
                  <p className="text-xs font-medium text-plum-700/80">{label}</p>
                  <p className="mt-1 text-2xl font-semibold tabular-nums">{n.toLocaleString("en-IN")}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              {([
                [Buildings, "Organisation logins", `${orgs.length} staff login${orgs.length === 1 ? "" : "s"} can open SAKHI Sense.`, "Add a staff login", () => go("organisations", "org-name")],
                [ChartBar, "Live dashboard", "Totals from all signed-in SAKHI users, refreshed every 10 seconds.", "Open Sense", () => { location.href = "/sense"; }],
                [Users, "Users", `${active} of ${users.length} account${users.length === 1 ? "" : "s"} checked in during the last 30 days.`, "View users", () => go("users")],
              ] as const).map(([Icon, title, text, action, onClick]) => (
                <section key={title} className={`${card} flex flex-col p-4 md:p-5`}>
                  <h2 className="flex items-center gap-2 text-base font-semibold"><Icon size={18} aria-hidden /> {title}</h2>
                  <p className="mt-1 flex-1 text-sm text-ink-soft">{text}</p>
                  <button type="button" onClick={onClick} className={`${btnOutline} mt-4 self-start`}>{action} <ArrowRight size={14} aria-hidden /></button>
                </section>
              ))}
            </div>

            <section className={`${card} p-4 md:p-5`} aria-labelledby="recent">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id="recent" className="text-base font-semibold">Newest accounts</h2>
                <button type="button" onClick={() => go("users")} className={btnOutline}>See all users <ArrowRight size={14} aria-hidden /></button>
              </div>
              {users.length === 0 ? <p className="mt-3 text-sm text-ink-soft">No accounts yet.</p> : (
                <ul className="mt-3 divide-y divide-plum-900/5">
                  {users.slice(0, 5).map(u => (
                    <li key={u.email} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                      <span className="min-w-0"><span className="font-medium">{u.name || u.email}</span>{u.name && <span className="ml-2 text-ink-soft">{u.email}</span>}</span>
                      <span className="text-ink-soft">Joined {date(u.joined)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}

        {data && tab === "organisations" && <AdminOrgs orgs={orgs} busy={busy} error={formError} onAdd={add} onRemove={remove} />}
        {data && tab === "users" && <AdminUsers users={users} />}
      </main>
    </div>
  );
}
