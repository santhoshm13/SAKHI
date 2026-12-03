"use client";

import { useId, useState, type ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight, Info } from "@phosphor-icons/react";
import type { Compare, Safe } from "@/lib/sense";

/** Chart colours, from the app theme. */
export const C = {
  plum: "#2a152f", lav: "#8f63c2", lavLt: "#d9c2ee", pink: "#d14d6d",
  green: "#15803d", amber: "#b45309", grey: "#9ca3af", grid: "#ece0f7",
};

/** A count, or "<5" when it is hidden for privacy. */
export const fmt = (n: Safe) => (n === null ? "<5" : n.toLocaleString("en-IN"));

const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lavender-500";

export function InfoTip({ text, label }: { text: string; label: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <span className="relative -m-2 shrink-0 print:hidden">
      <button type="button" aria-label={label} aria-expanded={open} aria-describedby={open ? id : undefined}
        onClick={() => setOpen(o => !o)} onBlur={() => setOpen(false)} onKeyDown={e => e.key === "Escape" && setOpen(false)}
        className={`grid h-11 w-11 place-items-center rounded-full text-plum-700/60 hover:text-plum-900 ${focus}`}>
        <Info size={16} weight="bold" aria-hidden />
      </button>
      {open && (
        <span id={id} role="tooltip" className="absolute right-0 top-10 z-20 w-64 rounded-lg bg-plum-900 p-3 text-xs font-normal leading-relaxed text-cream shadow-lg">
          {text}
        </span>
      )}
    </span>
  );
}

export function Card({ title, sub, info, infoLabel, className = "", children }: {
  title: string; sub?: string; info?: string; infoLabel?: string; className?: string; children: ReactNode;
}) {
  return (
    <section className={`break-inside-avoid rounded-xl border border-plum-900/10 bg-white p-4 md:p-5 ${className}`}>
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-plum-900">{title}</h3>
          {sub && <p className="mt-0.5 text-xs text-plum-700/70">{sub}</p>}
        </div>
        {info && <InfoTip text={info} label={infoLabel || title} />}
      </div>
      {children}
    </section>
  );
}

export function Segment<T extends string | number>({ label, value, options, onChange }: {
  label: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-lg border border-plum-900/15 bg-white p-0.5">
      {options.map(o => (
        <button key={String(o.value)} type="button" role="radio" aria-checked={value === o.value} onClick={() => onChange(o.value)}
          className={`min-h-[40px] rounded-md px-3 text-sm font-medium transition-colors ${focus} ${value === o.value ? "bg-plum-900 text-cream" : "text-plum-800 hover:bg-lavender-50"}`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Change against the previous period of the same length. */
export function Delta({ value, vs, same }: { value: Compare; vs: string; same: string }) {
  const { now, before } = value;
  if (now === null || before === null) return null;
  const diff = now - before;
  if (diff === 0) return <p className="mt-1 text-xs text-plum-700/70">{same}</p>;
  const up = diff > 0;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  const pct = Math.abs(Math.round((diff / before) * 100));
  const amount = `${up ? "+" : "−"}${before ? `${pct || "<1"}%` : fmt(Math.abs(diff))}`;
  return (
    <p className="mt-1 flex flex-wrap items-center gap-1 text-xs text-plum-700/70">
      <span className={`inline-flex items-center font-semibold ${up ? "text-emerald-700" : "text-rose-700"}`}>
        <Icon size={12} weight="bold" aria-hidden />{amount}
      </span>
      {vs}
    </p>
  );
}

export function Kpi({ label, value, info, infoLabel, alert, children }: {
  label: string; value: string; info: string; infoLabel: string; alert?: boolean; children?: ReactNode;
}) {
  return (
    <div className="break-inside-avoid rounded-xl border border-plum-900/10 bg-white px-4 py-3">
      <div className="flex items-start justify-between gap-1">
        <p className="text-xs font-medium text-plum-700/80">{label}</p>
        <InfoTip text={info} label={infoLabel} />
      </div>
      <p className={`mt-1 text-2xl font-semibold tabular-nums ${alert ? "text-rose-700" : "text-plum-900"}`}>{value}</p>
      {children}
    </div>
  );
}

/** Horizontal bars, each a share of `total`. */
export function Bars({ rows, total }: { rows: { label: string; value: Safe; color: string }[]; total: Safe }) {
  return (
    <ul className="space-y-2.5">
      {rows.map(r => {
        const width = r.value && total ? Math.max(2, Math.round((r.value / total) * 100)) : 0;
        return (
          <li key={r.label}>
            <div className="flex justify-between gap-2 text-xs">
              <span className="text-plum-800">{r.label}</span>
              <span className="font-semibold tabular-nums text-plum-900">
                {fmt(r.value)}{r.value && total ? <span className="ml-1 font-normal text-plum-700/60">{Math.round((r.value / total) * 100)}%</span> : null}
              </span>
            </div>
            <div className="mt-1 h-2 rounded-full bg-lavender-50">
              <div className="h-2 rounded-full" style={{ width: `${width}%`, background: r.color }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
