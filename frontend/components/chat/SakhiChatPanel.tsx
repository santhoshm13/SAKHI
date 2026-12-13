"use client";
import React, { useEffect, useRef, useState } from "react";
import { Microphone, SpeakerHigh, SpeakerSlash, Trash, Waveform, WifiSlash, LockSimple, ShieldCheck } from "@phosphor-icons/react";
import ChatMarkdown from "./ChatMarkdown";
import { useLanguage } from "@/context/LanguageContext";
import { detectLanguageFromScript, getLanguage } from "@/lib/languages";
import { formatLocalizedDate } from "@/lib/formatDate";
import type { SakhiChat, Engine } from "@/hooks/useSakhiChat";

export interface QuickReply { label: string; text: string; send?: boolean }

const ENGINE_TAG_META: Partial<Record<Engine, { key: string; icon: React.ReactNode }>> = {
  offline: { key: "chat.engineOffline", icon: <WifiSlash size={11} /> },
  local: { key: "chat.engineLocal", icon: <LockSimple size={11} /> },
  safety: { key: "chat.engineSafety", icon: <ShieldCheck size={11} weight="fill" /> },
  guard: { key: "chat.engineGuard", icon: <ShieldCheck size={11} /> },
};

const NOTICE_KEY: Record<string, string> = {
  "daily-limit": "chat.noticeDailyLimit",
  private: "chat.noticePrivate",
  "no-consent": "chat.noticeNoConsent",
  unavailable: "chat.noticeUnavailable",
  "no-key": "chat.noticeNoKey",
  "english-only": "chat.noticeEnglishOnly",
};

/** "Today", "Yesterday" or "18 Nov" for a message's time; undefined when unknown. */
function formatDayLabel(at: string | undefined, t: (k: string) => string, lang: string): string | undefined {
  if (!at) return undefined;
  const d = new Date(at);
  if (isNaN(d.getTime())) return undefined;
  const key = (x: Date) => x.toDateString();
  const now = new Date();
  const y = new Date(now); y.setDate(now.getDate() - 1);
  if (key(d) === key(now)) return t("common.today");
  if (key(d) === key(y)) return t("common.yesterday");
  return formatLocalizedDate(d, lang, { day: "numeric", month: "short", year: d.getFullYear() === now.getFullYear() ? undefined : "numeric" });
}

interface Props {
  chat: SakhiChat;
  emptyState?: React.ReactNode;
  headerText?: string;
  headerAction?: React.ReactNode;
  quickReplies?: QuickReply[];
}

export default function SakhiChatPanel({ chat, emptyState, headerText, headerAction, quickReplies = [] }: Props) {
  const { language, t } = useLanguage();
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Follow new messages only while she is at the bottom; if she scrolled up to
  // read, leave her there. Her own message always brings the view back down.
  const atBottom = useRef(true);
  const onScroll = () => {
    const el = scrollRef.current;
    if (el) atBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
  };
  // Saved history loads in one go: jump straight to the newest message, after layout
  const seen = useRef(0);
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const firstLoad = seen.current === 0 && chat.messages.length > 1;
    seen.current = chat.messages.length;
    if (!firstLoad && !atBottom.current) return;
    const go = () => el.scrollTo({ top: el.scrollHeight, behavior: firstLoad || chat.interim ? "auto" : "smooth" });
    go();
    if (firstLoad) requestAnimationFrame(() => requestAnimationFrame(go));
  }, [chat.messages.length, chat.isLoading, chat.interim]);

  const submit = (text: string) => {
    if (!text.trim() || chat.isLoading) return;
    atBottom.current = true;
    chat.sendMessage(text);
    setInput("");
  };

  const pick = (q: QuickReply) => {
    if (q.send) submit(q.text);
    else { setInput(q.text); inputRef.current?.focus(); }
  };

  const showChips = !chat.isLoading && !chat.listening && quickReplies.length > 0
    && (chat.messages.length === 0 || chat.messages[chat.messages.length - 1].role === "assistant");
  const notice = chat.notice && NOTICE_KEY[chat.notice] ? t(NOTICE_KEY[chat.notice]) : null;

  const isTextRtl = (text: string): boolean => {
    const code = detectLanguageFromScript(text);
    if (!code) return false;
    return getLanguage(code).direction === "rtl";
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="flex items-center justify-between gap-2 mb-2 shrink-0">
        <span className="text-[11px] sm:text-xs text-plum-900/55 truncate">{headerText || t("chat.title")}</span>
        <div className="flex items-center gap-1.5 shrink-0">
          {headerAction}
          {chat.messages.length > 0 && (
            <button
              type="button"
              onClick={() => { if (window.confirm(t("chat.clearConfirm"))) chat.clearChat(); }}
              className="p-1.5 rounded-full text-plum-900/40 hover:text-pink-600 hover:bg-pink-50 transition-colors"
              title={t("chat.clearChat")}
              aria-label={t("chat.clearChat")}
            >
              <Trash size={15} />
            </button>
          )}
        </div>
      </div>

      {chat.isSpeaking && (
        <div className="mb-2 shrink-0 flex items-center justify-between gap-2 rounded-xl bg-pink-50/90 border border-pink-200/80 px-3 py-1.5 text-xs text-pink-700 animate-in fade-in duration-200 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="flex items-end gap-0.5 h-3">
              <span className="w-1 bg-pink-500 rounded-full animate-bounce h-2" style={{ animationDuration: '0.6s' }} />
              <span className="w-1 bg-pink-500 rounded-full animate-bounce h-3" style={{ animationDuration: '0.8s', animationDelay: '0.15s' }} />
              <span className="w-1 bg-pink-500 rounded-full animate-bounce h-1.5" style={{ animationDuration: '0.7s', animationDelay: '0.3s' }} />
            </span>
            <span className="font-medium text-xs">{t("chat.speaking")}</span>
          </div>
          <button
            type="button"
            onClick={chat.stopSpeaking}
            className="text-[11px] font-semibold text-pink-600 hover:text-pink-800 underline underline-offset-2"
          >
            {t("chat.interrupt")}
          </button>
        </div>
      )}

      {chat.isTranslatingHistory && (
        <div className="mb-2 shrink-0 rounded-xl bg-pink-50/80 border border-pink-200/60 px-3 py-1.5 text-[11px] sm:text-xs text-pink-700 animate-pulse">
          {t("chat.translatingHistory")}
        </div>
      )}

      {notice && (
        <div className="mb-2 shrink-0 rounded-xl bg-amber-50/90 border border-amber-200/70 px-3 py-1.5 text-[11px] sm:text-xs text-amber-900">{notice}</div>
      )}

      <div ref={scrollRef} onScroll={onScroll} className="flex-1 min-h-0 overflow-y-auto overscroll-contain custom-scrollbar mb-3 flex flex-col gap-3 sm:gap-4 pr-2 [&>*]:shrink-0" aria-live="polite">
        {chat.messages.length === 0 && emptyState}
        {chat.messages.map((m, i) => {
          const tagMeta = m.role === "assistant" && m.engine ? ENGINE_TAG_META[m.engine] : undefined;
          const rtl = isTextRtl(m.text);
          const day = formatDayLabel(m.at, t, language);
          const showDay = day && day !== formatDayLabel(chat.messages[i - 1]?.at, t, language);
          return (
            <React.Fragment key={m.id}>
            {showDay && (
              <div className="self-center text-[11px] text-plum-900/50 bg-white/70 border border-pink-100 rounded-full px-3 py-0.5">{day}</div>
            )}
            <div
              key={m.id}
              dir={rtl ? "rtl" : "ltr"}
              className={`max-w-[88%] sm:max-w-[85%] p-3 sm:p-4 rounded-2xl text-sm sm:text-base shadow-sm border ${
                rtl ? "text-right " : ""
              }${
                m.role === "user"
                  ? "bg-pink-100/90 text-pink-900 self-end rounded-tr-sm border-white/40 whitespace-pre-wrap"
                  : m.engine === "safety"
                  ? "bg-rose-50 text-plum-900 self-start rounded-tl-sm border-rose-200"
                  : "bg-white/90 backdrop-blur-md text-plum-900 self-start rounded-tl-sm border-white/40"
              }`}
            >
              {m.role === "assistant" ? <ChatMarkdown text={m.text} /> : m.text}
              {tagMeta && (
                <span className="mt-2 inline-flex items-center gap-1 text-[10px] uppercase tracking-wide text-plum-900/45">
                  {tagMeta.icon} {t(tagMeta.key)}
                </span>
              )}
            </div>
            </React.Fragment>
          );
        })}
        {chat.listening && (
          <div className="max-w-[85%] self-end rounded-2xl rounded-tr-sm p-3 text-sm bg-pink-50 border border-dashed border-pink-300 text-pink-800/80 italic">
            {chat.interim || t("chat.listening")}
          </div>
        )}
        {chat.isLoading && (
          <div className="bg-white/90 text-plum-900 self-start rounded-2xl rounded-tl-sm p-3 sm:p-4 shadow-sm border border-white/40 flex gap-1.5 items-center" aria-label={t("chat.typingAria")}>
            {[0, 150, 300].map(d => <div key={d} className="w-2 h-2 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: `${d}ms` }} />)}
          </div>
        )}
      </div>

      {showChips && (
        <div className="flex gap-1.5 overflow-x-auto [scrollbar-width:none] mb-2 shrink-0 pb-0.5">
          {quickReplies.map(q => (
            <button
              key={q.label}
              type="button"
              onClick={() => pick(q)}
              className="shrink-0 text-xs px-3 py-1.5 rounded-full bg-white/80 border border-pink-200 text-pink-700 hover:bg-pink-50 transition-colors"
            >
              {q.label}
            </button>
          ))}
        </div>
      )}

      {chat.voiceError && (
        <div className="mb-2 shrink-0 flex items-start justify-between gap-2 rounded-xl bg-rose-50 border border-rose-200 px-3 py-1.5 text-[11px] sm:text-xs text-rose-800">
          <span>{chat.voiceError}</span>
          <button type="button" onClick={chat.clearVoiceError} className="font-semibold" aria-label="Dismiss">×</button>
        </div>
      )}

      <form onSubmit={e => { e.preventDefault(); submit(input); }} className="relative shrink-0 mt-auto">
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={e => {
            if (chat.isSpeaking) chat.stopSpeaking();
            setInput(e.target.value);
          }}
          placeholder={chat.handsFree ? t("chat.placeholderHandsFree") : t("chat.placeholder")}
          aria-label="Message Sakhi"
          className="w-full bg-white/60 border border-plum-900/10 rounded-2xl pl-3.5 sm:pl-5 pr-36 sm:pr-40 py-3 sm:py-4 text-plum-900 placeholder:text-plum-900/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-300/70 transition-[border-color,background-color,box-shadow] text-xs sm:text-base shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)]"
        />
        <div className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 sm:gap-1.5">
          <button
            type="button"
            onClick={chat.toggleAutoPlayVoice}
            aria-pressed={chat.autoPlayVoice}
            className={`p-2 sm:p-2.5 rounded-full transition-colors duration-300 ${chat.autoPlayVoice ? "bg-pink-100 text-pink-600 hover:bg-pink-200" : "bg-gray-100 text-gray-400 hover:bg-gray-200"}`}
            title={chat.autoPlayVoice ? t("chat.voiceRepliesOn") : t("chat.voiceRepliesOff")}
            aria-label={chat.autoPlayVoice ? t("chat.voiceRepliesOn") : t("chat.voiceRepliesOff")}
          >
            {chat.autoPlayVoice ? <SpeakerHigh weight="fill" className="w-4 h-4 sm:w-5 sm:h-5" /> : <SpeakerSlash weight="fill" className="w-4 h-4 sm:w-5 sm:h-5" />}
          </button>
          {chat.micSupported && (
            <button
              type="button"
              onClick={() => chat.setHandsFree(!chat.handsFree)}
              className={`p-2 sm:p-2.5 rounded-full transition-colors duration-300 ${chat.handsFree ? "bg-pink-500 text-white" : "bg-plum-900/5 text-plum-900/70 hover:bg-pink-100 hover:text-pink-600"}`}
              title={chat.handsFree ? t("chat.handsFreeOn") : t("chat.handsFreeOff")}
              aria-pressed={chat.handsFree}
              aria-label={chat.handsFree ? t("chat.handsFreeOn") : t("chat.handsFreeOff")}
            >
              <Waveform weight={chat.handsFree ? "bold" : "regular"} className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          )}
          <button
            type="button"
            onClick={chat.toggleListening}
            className={`p-2 sm:p-2.5 rounded-full transition-colors duration-300 ${chat.listening ? "bg-pink-200 text-pink-600 shadow-[0_0_15px_rgba(244,114,182,0.5)] animate-pulse" : "bg-plum-900/5 text-plum-900 hover:bg-pink-100 hover:text-pink-600"}`}
            title={chat.listening ? t("chat.stopListening") : t("chat.speakToSakhi")}
            aria-label={chat.listening ? t("chat.stopListening") : t("chat.speakToSakhi")}
          >
            <Microphone weight={chat.listening ? "fill" : "regular"} className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
          <button
            type="submit"
            disabled={!input.trim() || chat.isLoading}
            aria-label={t("chat.send")}
            className="p-2 sm:p-2.5 rounded-full bg-pink-500 text-white hover:bg-pink-600 transition-colors disabled:opacity-50 disabled:bg-plum-900/10 disabled:text-plum-900/30 shadow-md"
          >
            <svg className="w-4 h-4 sm:w-[18px] sm:h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}
