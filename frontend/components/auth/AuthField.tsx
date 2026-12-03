"use client";

import React from "react";
import { WarningCircle } from "@phosphor-icons/react";

type AuthFieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  error?: string;
  hint?: React.ReactNode;
  /** Optional control rendered inside the right edge of the input (e.g. show-password toggle). */
  trailing?: React.ReactNode;
  /** Optional element rendered on the label row, right-aligned (e.g. "Forgot password?"). */
  labelAction?: React.ReactNode;
};

/** Labelled input with inline error + hint, wired for screen readers. */
export function AuthField({ id, label, error, hint, trailing, labelAction, className, ...input }: AuthFieldProps) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-plum-800">
          {label}
        </label>
        {labelAction}
      </div>
      <div className="relative">
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`w-full rounded-xl border bg-white/80 px-4 py-3 text-base text-plum-900 placeholder:text-ink-faint focus:bg-white focus-visible:outline-none focus-visible:ring-2 transition-[border-color,background-color,box-shadow] duration-150 disabled:opacity-60 ${
            trailing ? "pr-12" : ""
          } ${
            error
              ? "border-blush-500 focus:border-blush-500 focus-visible:ring-blush-400/40"
              : "border-plum-900/15 hover:border-plum-900/30 focus:border-lavender-500 focus-visible:ring-lavender-500/40"
          } ${className ?? ""}`}
          {...input}
        />
        {trailing}
      </div>
      {error && (
        <p id={errorId} className="flex items-start gap-1.5 text-sm text-blush-500">
          <WarningCircle size={16} weight="fill" aria-hidden="true" className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
      {hint && (
        <div id={hintId} className="text-sm text-ink-soft">
          {hint}
        </div>
      )}
    </div>
  );
}
