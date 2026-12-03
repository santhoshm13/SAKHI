"use client";

import React, { useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle, WarningCircle } from "@phosphor-icons/react";
import { SakhiSpinner } from "@/components/SakhiSpinner";
import { useLanguage } from "@/context/LanguageContext";
import { AuthField } from "./AuthField";

type Step = "request" | "confirm" | "done";

interface ForgotPasswordPanelProps {
  initialEmail: string;
  /** Return to sign-in, with the email to prefill. */
  onBack: (email: string) => void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Two-step password reset: email a 6-digit code, then set a new password with it. */
export function ForgotPasswordPanel({ initialEmail, onBack }: ForgotPasswordPanelProps) {
  const { t } = useLanguage();
  const [step, setStep] = useState<Step>("request");
  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const post = async (url: string, body: object) => {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || t("auth.genericError"));
  };

  const sendCode = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setError(null);
    const trimmed = email.trim().toLowerCase();
    if (!EMAIL_RE.test(trimmed)) {
      setFieldErrors({ email: t("auth.validEmailRequired") });
      return;
    }
    setFieldErrors({});
    setBusy(true);
    try {
      await post("/api/auth/password-reset/request", { email: trimmed });
      setEmail(trimmed);
      setCode("");
      setStep("confirm");
    } catch (err: any) {
      setError(err?.message || t("auth.genericError"));
    } finally {
      setBusy(false);
    }
  };

  const setNewPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const errs: Record<string, string> = {};
    if (!/^\d{6}$/.test(code.trim())) errs.code = t("auth.resetCodeInvalid", "Enter the 6-digit code from the email.");
    if (password.length < 8) errs.password = t("auth.passwordTooShort");
    else if (password !== confirm) errs.confirm = t("auth.passwordsDoNotMatch");
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;

    setBusy(true);
    try {
      await post("/api/auth/password-reset/confirm", { email, code: code.trim(), password });
      setStep("done");
    } catch (err: any) {
      setError(err?.message || t("auth.genericError"));
    } finally {
      setBusy(false);
    }
  };

  const backLink = (
    <button
      type="button"
      onClick={() => onBack(email)}
      className="mb-4 inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-lavender-600 hover:text-plum-900 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lavender-500"
    >
      <ArrowLeft size={14} weight="bold" aria-hidden="true" />
      <span>{t("auth.backToSignIn", "Back to sign in")}</span>
    </button>
  );

  if (step === "done") {
    return (
      <div role="status" className="space-y-5">
        <CheckCircle size={44} weight="duotone" aria-hidden="true" className="text-lavender-500" />
        <h1 className="text-2xl sm:text-3xl font-semibold leading-tight tracking-tight text-plum-900">
          {t("auth.passwordUpdatedTitle", "Password updated")}
        </h1>
        <p className="text-base leading-relaxed text-plum-800">
          {t("auth.passwordUpdatedBody", "Sign in with your new password to continue.")}
        </p>
        <button
          type="button"
          onClick={() => onBack(email)}
          className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-plum-900 px-6 py-3.5 text-sm font-medium text-cream hover:bg-plum-800 active:scale-[0.99] transition-[background-color,transform] duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lavender-500 focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
        >
          <span>{t("auth.signIn")}</span>
          <ArrowRight size={16} weight="bold" aria-hidden="true" />
        </button>
      </div>
    );
  }

  const submitLabel = step === "request" ? t("auth.sendCode") : t("auth.setNewPassword");

  return (
    <div>
      {backLink}
      <header className="mb-5">
        <h1 className="text-2xl sm:text-3xl font-semibold leading-tight tracking-tight text-plum-900">
          {t("auth.resetTitle")}
        </h1>
        <p className="mt-1.5 text-base leading-relaxed text-plum-800">
          {step === "request"
            ? t("auth.resetRequestBody", "Enter your account email and we'll send you a 6-digit code.")
            : t("auth.resetCodeSent", "If an account exists for {email}, a code is on its way. It expires in 15 minutes.").replace(
                "{email}",
                email
              )}
        </p>
      </header>

      {error && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-xl bg-blush-50 border border-blush-300 px-4 py-3 text-sm text-plum-900"
        >
          <WarningCircle size={18} weight="fill" aria-hidden="true" className="text-blush-500 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={step === "request" ? sendCode : setNewPassword} noValidate className="space-y-4">
        {step === "request" ? (
          <AuthField
            id="reset-email"
            label={t("auth.email")}
            type="email"
            inputMode="email"
            autoComplete="email"
            autoFocus
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={t("auth.emailPlaceholder")}
            disabled={busy}
            error={fieldErrors.email}
          />
        ) : (
          <>
            <AuthField
              id="reset-code"
              label={t("auth.resetCodeLabel")}
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              autoFocus
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              disabled={busy}
              error={fieldErrors.code}
              className="tracking-[0.4em] font-medium tabular-nums"
            />
            <AuthField
              id="reset-password"
              label={t("auth.newPasswordLabel")}
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={busy}
              error={fieldErrors.password}
              hint={fieldErrors.password ? undefined : t("auth.passwordHint")}
            />
            <AuthField
              id="reset-confirm"
              label={t("auth.confirmNewPasswordLabel")}
              type="password"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              disabled={busy}
              error={fieldErrors.confirm}
            />
          </>
        )}

        <button
          type="submit"
          disabled={busy}
          aria-busy={busy}
          className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-full bg-plum-900 px-6 py-3.5 text-sm font-medium text-cream hover:bg-plum-800 active:scale-[0.99] transition-[background-color,transform] duration-150 cursor-pointer disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lavender-500 focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
        >
          {busy ? <SakhiSpinner size="sm" className="text-pink-300" aria-hidden="true" /> : null}
          <span>{busy ? t("common.loading") : submitLabel}</span>
        </button>
      </form>

      {step === "confirm" && (
        <button
          type="button"
          onClick={() => sendCode()}
          disabled={busy}
          className="mt-4 w-full rounded-full px-4 py-2.5 text-sm font-medium text-lavender-600 hover:text-plum-900 hover:bg-cream-deep/60 transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lavender-500"
        >
          {t("auth.sendNewCode")}
        </button>
      )}
    </div>
  );
}
