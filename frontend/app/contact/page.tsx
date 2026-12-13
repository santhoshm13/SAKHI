"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, EnvelopeSimple, PaperPlaneTilt, Check, Copy } from "@phosphor-icons/react";
import LanguageSelector from "@/components/LanguageSelector";
import { useDynamicTranslations } from "@/hooks/useDynamicTranslations";

const TEAM_EMAIL = "balajisabk32@gmail.com";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);

  const tx = useDynamicTranslations([
    "Back to Home",
    "We're here to listen",
    "Reach Team Sakhi gently — whether you have a question, feedback, or need support with your account.",
    "Email & Gmail",
    "Write to us anytime. We read every note with care.",
    "Open in Gmail",
    "Copy email",
    "Copied",
    "Send a gentle note",
    "Your name (optional)",
    "Topic",
    "Your message",
    "Write your thoughts or question here...",
    "Send via Email",
    "Sakhi is a health companion, not a substitute for emergency medical care. For urgent medical help, please call 112 or 108.",
  ]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(TEAM_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const mailSubject = encodeURIComponent(subject.trim() || "Sakhi — Gentle note");
    const bodyText = `${name.trim() ? `From: ${name.trim()}\n\n` : ""}${message.trim()}`;
    const mailBody = encodeURIComponent(bodyText);
    window.location.href = `mailto:${TEAM_EMAIL}?subject=${mailSubject}&body=${mailBody}`;
  };

  const gmailUrl = `https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(TEAM_EMAIL)}`;

  return (
    <div className="min-h-[100dvh] bg-cream text-plum-900">
      <header className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 pb-4 flex items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-plum-900/75 hover:text-plum-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{tx("Back to Home")}</span>
        </Link>
        <div className="flex items-center gap-3">
          <LanguageSelector />
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="text-center max-w-xl mx-auto mb-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/sakhi-round-logo.png" alt="Sakhi" className="w-12 h-12 rounded-full mx-auto mb-4 shadow-sm" />
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-plum-900">
            {tx("We're here to listen")}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-plum-900/70 leading-relaxed">
            {tx("Reach Team Sakhi gently — whether you have a question, feedback, or need support with your account.")}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-5">
          {/* Direct Gmail / Email Card */}
          <section className="md:col-span-2 rounded-3xl bg-white/80 backdrop-blur-md border border-plum-900/10 p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-2xl bg-lavender-100 text-plum-900 flex items-center justify-center mb-4">
                <EnvelopeSimple weight="duotone" className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-semibold text-plum-900">{tx("Email & Gmail")}</h2>
              <p className="mt-1.5 text-xs sm:text-sm text-plum-900/65 leading-relaxed">
                {tx("Write to us anytime. We read every note with care.")}
              </p>
              <a
                href={`mailto:${TEAM_EMAIL}`}
                className="mt-4 inline-block text-sm font-semibold text-[#4a2a52] underline underline-offset-2 break-all"
              >
                {TEAM_EMAIL}
              </a>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <a
                href={gmailUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#3d2547] hover:bg-[#4a2a52] text-white text-sm font-semibold px-4 py-2.5 transition-colors"
              >
                <EnvelopeSimple className="w-4 h-4" />
                <span>{tx("Open in Gmail")}</span>
              </a>
              <button
                type="button"
                onClick={handleCopy}
                className="w-full inline-flex items-center justify-center gap-2 rounded-full border border-plum-900/15 bg-white hover:bg-lavender-50 text-plum-900 text-sm font-medium px-4 py-2.5 transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? tx("Copied") : tx("Copy email")}</span>
              </button>
            </div>
          </section>

          {/* Gentle Note Form */}
          <section className="md:col-span-3 rounded-3xl bg-white/80 backdrop-blur-md border border-plum-900/10 p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-plum-900 mb-4">{tx("Send a gentle note")}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-medium text-plum-900/75 mb-1">
                  {tx("Your name (optional)")}
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-plum-900/15 bg-white px-3.5 py-2.5 text-sm text-plum-900 focus:outline-none focus:ring-2 focus:ring-lavender-400"
                />
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-xs font-medium text-plum-900/75 mb-1">
                  {tx("Topic")}
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full rounded-xl border border-plum-900/15 bg-white px-3.5 py-2.5 text-sm text-plum-900 focus:outline-none focus:ring-2 focus:ring-lavender-400"
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-medium text-plum-900/75 mb-1">
                  {tx("Your message")}
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={tx("Write your thoughts or question here...")}
                  className="w-full rounded-xl border border-plum-900/15 bg-white px-3.5 py-2.5 text-sm text-plum-900 focus:outline-none focus:ring-2 focus:ring-lavender-400 resize-none"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-pink-500 hover:bg-pink-600 text-white text-sm font-semibold px-6 py-2.5 shadow-sm transition-colors cursor-pointer"
              >
                <PaperPlaneTilt weight="fill" className="w-4 h-4" />
                <span>{tx("Send via Email")}</span>
              </button>
            </form>
          </section>
        </div>

        <p className="mt-8 text-center text-xs text-plum-900/55 max-w-xl mx-auto">
          {tx("Sakhi is a health companion, not a substitute for emergency medical care. For urgent medical help, please call 112 or 108.")}
        </p>
      </main>
    </div>
  );
}
