"use client";

import { type FormEvent } from "react";
import { Trash, UserPlus } from "@phosphor-icons/react";
import type { SenseAccount } from "@/lib/senseAccess";
import { btnPrimary, card, date, input } from "./ui";

/** Add and remove the staff logins that may open SAKHI Sense. */
export function AdminOrgs({ orgs, busy, error, onAdd, onRemove }: {
  orgs: SenseAccount[]; busy: boolean; error: string | null;
  onAdd: (body: Record<string, FormDataEntryValue>) => Promise<boolean>; onRemove: (email: string) => void;
}) {
  const add = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (await onAdd(Object.fromEntries(new FormData(form)))) form.reset();
  };
  const orgCount = new Set(orgs.map(o => o.org.toLowerCase())).size;

  return (
    <div className="space-y-4">
      <section className={`${card} p-4 md:p-5`} aria-labelledby="add-login">
        <h2 id="add-login" className="flex items-center gap-2 text-base font-semibold"><UserPlus size={18} aria-hidden /> Add a staff login</h2>
        <p className="mt-1 text-sm text-ink-soft">The person signs in on the normal SAKHI sign-in page with this email (Google or email and password) and lands on SAKHI Sense. Add one login per staff member.</p>
        <form onSubmit={add} className="mt-4 grid gap-3 md:grid-cols-[1fr_1fr_1fr_auto] md:items-end">
          <label className="text-xs font-medium text-plum-700/80">Organisation
            <input id="org-name" name="org" required minLength={2} maxLength={100} className={input} placeholder="e.g. Sneha Foundation" />
          </label>
          <label className="text-xs font-medium text-plum-700/80">Area
            <input name="area" required minLength={2} maxLength={100} className={input} placeholder="e.g. Khordha district" />
          </label>
          <label className="text-xs font-medium text-plum-700/80">Staff email
            <input name="email" type="email" required className={input} placeholder="e.g. coordinator@ngo.org" />
          </label>
          <button disabled={busy} className={btnPrimary}>{busy ? "Saving…" : "Add login"}</button>
        </form>
        {error && <p role="alert" className="mt-2 text-sm text-rose-700">{error}</p>}
      </section>

      <section className={`${card} p-4 md:p-5`} aria-labelledby="logins">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="logins" className="text-base font-semibold">Staff logins</h2>
          <p className="text-sm text-ink-soft">{orgCount} organisation{orgCount === 1 ? "" : "s"} · {orgs.length} login{orgs.length === 1 ? "" : "s"}</p>
        </div>
        {orgs.length === 0 ? (
          <p className="mt-4 rounded-lg bg-lavender-50 px-4 py-6 text-center text-sm text-ink-soft">No staff logins yet. Add the first one above.</p>
        ) : (
          <div className="relative -mx-4 mt-3 overflow-x-auto md:mx-0">
            <table className="w-full min-w-[600px] text-sm">
              <thead><tr className="border-b border-plum-900/10 text-left text-xs text-plum-700/80">
                <th className="px-4 py-2 font-medium md:pl-0">Organisation</th><th className="px-2 py-2 font-medium">Area</th>
                <th className="px-2 py-2 font-medium">Email</th><th className="px-2 py-2 font-medium">Added</th>
                <th className="px-2 py-2 text-right font-medium">Action</th>
              </tr></thead>
              <tbody>
                {[...orgs].sort((a, b) => a.org.localeCompare(b.org)).map(o => (
                  <tr key={o.email} className="border-b border-plum-900/5">
                    <td className="px-4 py-2 font-medium md:pl-0">{o.org}</td>
                    <td className="px-2">{o.area}</td>
                    <td className="px-2">{o.email}</td>
                    <td className="px-2 text-ink-soft">{date(o.createdAt)}</td>
                    <td className="px-2 text-right">
                      <button type="button" disabled={busy} onClick={() => onRemove(o.email)} aria-label={`Remove ${o.email}`}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3 text-sm font-medium text-rose-700 hover:bg-rose-50 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-500">
                        <Trash size={15} aria-hidden /> Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
