"use client";

import { useState } from "react";
import { MagnifyingGlass } from "@phosphor-icons/react";
import { card, date, input, within, type AdminUser } from "./ui";

const FILTERS = [
  ["all", "All"],
  ["active", "Active in 30 days"],
  ["inactive", "Not active"],
  ["new", "Not set up"],
] as const;
type Filter = (typeof FILTERS)[number][0];

const keep: Record<Filter, (u: AdminUser) => boolean> = {
  all: () => true,
  active: u => within(u.lastActive, 30),
  inactive: u => !within(u.lastActive, 30),
  new: u => !u.her && !u.mom,
};

/** Accounts and activity counts only, never what a woman logged. */
export function AdminUsers({ users }: { users: AdminUser[] }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const needle = q.trim().toLowerCase();
  const shown = users.filter(u => keep[filter](u) && (!needle || `${u.name || ""} ${u.email}`.toLowerCase().includes(needle)));

  return (
    <section className={`${card} p-4 md:p-5`} aria-labelledby="users-title">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="users-title" className="text-base font-semibold">Users and engagement</h2>
        <p className="text-sm text-ink-soft">Showing {shown.length} of {users.length}</p>
      </div>
      <p className="mt-1 text-sm text-ink-soft">Account details and check-in counts only. No health data is shown here.</p>

      <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-end">
        <label className="relative block text-xs font-medium text-plum-700/80 md:w-80">Search by name or email
          <MagnifyingGlass size={16} aria-hidden className="pointer-events-none absolute bottom-3 left-3 text-plum-700/50" />
          <input type="search" value={q} onChange={e => setQ(e.target.value)} className={`${input} pl-9`} placeholder="e.g. priya or @gmail.com" />
        </label>
        <div role="radiogroup" aria-label="Filter users" className="flex flex-wrap gap-2">
          {FILTERS.map(([key, label]) => (
            <button key={key} type="button" role="radio" aria-checked={filter === key} onClick={() => setFilter(key)}
              className={`min-h-[40px] rounded-full px-4 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lavender-500 ${filter === key ? "bg-plum-900 text-cream" : "border border-plum-900/15 bg-white text-plum-900 hover:bg-lavender-50"}`}>
              {label} <span className="tabular-nums opacity-70">{users.filter(keep[key]).length}</span>
            </button>
          ))}
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="mt-4 rounded-lg bg-lavender-50 px-4 py-6 text-center text-sm text-ink-soft">No users match.</p>
      ) : (
        <div className="relative -mx-4 mt-4 overflow-x-auto md:mx-0">
          <table className="w-full min-w-[760px] text-sm">
            <thead><tr className="border-b border-plum-900/10 text-left text-xs text-plum-700/80">
              {["Name", "Email", "Sign-in", "Joined", "Last active", "Check-ins", "Modes"].map((h, i) => (
                <th key={h} className={`py-2 font-medium ${i ? "px-2" : "px-4 md:pl-0"} ${h === "Check-ins" ? "text-right" : ""}`}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {shown.map(u => (
                <tr key={u.email} className="border-b border-plum-900/5">
                  <td className="px-4 py-2 font-medium md:pl-0">{u.name || "–"}</td>
                  <td className="px-2">{u.email}</td>
                  <td className="px-2 capitalize">{u.provider || "–"}</td>
                  <td className="px-2">{date(u.joined)}</td>
                  <td className={`px-2 ${within(u.lastActive, 30) ? "" : "text-ink-soft"}`}>{date(u.lastActive)}</td>
                  <td className="px-2 text-right tabular-nums">{u.checkins}</td>
                  <td className="px-2">{[u.her && "Her", u.mom && "Mom"].filter(Boolean).join(", ") || "Not set up"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
