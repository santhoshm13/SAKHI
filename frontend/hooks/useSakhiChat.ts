"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  VOICE_ENABLED_KEY, createRecognizer, getLastLocalVoiceChange, primeAudio, recognitionSupported, setVoiceEnabled, speak, speechSupported,
  stopSpeaking as stopVoice, voiceEnabled, type Recognizer,
} from "@/lib/voice";
import { useLanguage } from "@/context/LanguageContext";
import { getLanguage, type SupportedLangCode } from "@/lib/languages";
import { loadLocalTxCache, needsTranslation, saveLocalTxCache, txCacheKey } from "@/lib/chat/clientTranslateCache";

export type ChatMode = "her" | "pregnancy";
export type Engine = "gemini" | "local" | "offline" | "safety" | "guard";

export type Message = {
  id: string;
  role: "user" | "assistant";
  text: string;
  engine?: Engine;
  /** ISO time, used for the day separators */
  at?: string;
  /** Original language code when created during the active session */
  sourceLang?: SupportedLangCode;
};

interface Options {
  mode: ChatMode;
  onChartUpdate?: (data: any) => void;
  profileName?: string;
}

const ENDPOINT: Record<ChatMode, string> = { her: "/api/ask-sakhi", pregnancy: "/api/ask-sakhi-pregnancy" };
const localKey = (mode: ChatMode) => `sakhi_chat_${mode}`;
const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

/**
 * One chat for Her Mode and Mom Mode: history that survives reloads, live
 * language translation without mutating saved history, single-source-of-truth
 * voice controls, and all chart updates.
 */
export function useSakhiChat({ mode, onChartUpdate, profileName }: Options) {
  const { language, t } = useLanguage();
  const [rawMessages, setRawMessages] = useState<Message[]>([]);
  const [txMap, setTxMap] = useState<Record<string, string>>(() => loadLocalTxCache());
  const [isTranslatingHistory, setIsTranslatingHistory] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  // false when the server has no database/file storage: the browser keeps the history
  const [serverStores, setServerStores] = useState(true);

  const [autoPlayVoice, setAutoPlayVoice] = useState(() => voiceEnabled());
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [mouthOpen, setMouthOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [handsFree, setHandsFreeState] = useState(false);
  // Checked after mount so server and client render the same markup
  const [micSupported, setMicSupported] = useState(true);
  useEffect(() => setMicSupported(recognitionSupported()), []);

  const chartRef = useRef(onChartUpdate);
  chartRef.current = onChartUpdate;
  const rawMessagesRef = useRef(rawMessages);
  rawMessagesRef.current = rawMessages;
  const txMapRef = useRef(txMap);
  txMapRef.current = txMap;
  const txSeqRef = useRef(0);
  const handsFreeRef = useRef(handsFree);
  handsFreeRef.current = handsFree;
  const recognizerRef = useRef<Recognizer | null>(null);
  const lastWordRef = useRef(0);
  const sendRef = useRef<(text: string, viaVoice?: boolean) => Promise<void>>(async () => {});

  // ---------------------------------------------------------------- history
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/chat-history?mode=${mode}`);
        const data = await res.json();
        if (cancelled) return;
        if (data.stored) {
          setServerStores(true);
          const loaded: Message[] = (data.messages || []).map((m: any) => ({
            id: newId(),
            role: m.role,
            text: m.text,
            engine: m.engine,
            at: m.at || undefined,
          }));
          setRawMessages(prev => (prev.length > 0 ? [...loaded, ...prev] : loaded));
        } else {
          setServerStores(false);
          const saved = JSON.parse(localStorage.getItem(localKey(mode)) || "[]");
          if (Array.isArray(saved)) {
            const loaded = saved.filter((m: any) => m?.text && (m.role === "user" || m.role === "assistant"));
            setRawMessages(prev => (prev.length > 0 ? [...loaded, ...prev] : loaded));
          }
        }
      } catch { /* offline: start empty */ }
    })();
    return () => { cancelled = true; };
  }, [mode]);

  useEffect(() => {
    if (serverStores) return;
    try { localStorage.setItem(localKey(mode), JSON.stringify(rawMessages.slice(-100))); } catch { /* storage full or blocked */ }
  }, [rawMessages, serverStores, mode]);

  // ---------------------------------------------------------------- live language translation of history
  useEffect(() => {
    const targetLang = getLanguage(language).code as SupportedLangCode;
    const seq = ++txSeqRef.current;

    const pendingItems: Array<{ key: string; role: "user" | "assistant"; text: string }> = [];
    const seenKeys = new Set<string>();
    const currentCache = txMapRef.current;

    for (const m of rawMessages) {
      if (!needsTranslation(m.text, targetLang, m.sourceLang)) continue;
      const cKey = txCacheKey(targetLang, m.text);
      if (currentCache[cKey] || seenKeys.has(cKey)) continue;
      seenKeys.add(cKey);
      pendingItems.push({ key: cKey, role: m.role, text: m.text });
    }

    if (pendingItems.length === 0) {
      setIsTranslatingHistory(false);
      return;
    }

    const controller = new AbortController();
    setIsTranslatingHistory(true);

    (async () => {
      try {
        const res = await fetch("/api/chat-translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({ targetLang, items: pendingItems.slice(-40) }),
        });
        if (!res.ok) return;
        const data = await res.json().catch(() => ({}));
        if (controller.signal.aborted || txSeqRef.current !== seq) return;
        const returned = data?.translations;
        if (returned && typeof returned === "object" && Object.keys(returned).length > 0) {
          setTxMap(prev => {
            const next = { ...prev, ...returned };
            txMapRef.current = next;
            saveLocalTxCache(next);
            return next;
          });
        }
      } catch { /* aborted or offline: fall back cleanly to original text */ }
      finally {
        if (!controller.signal.aborted && txSeqRef.current === seq) {
          setIsTranslatingHistory(false);
        }
      }
    })();

    return () => {
      controller.abort();
    };
  }, [rawMessages, language]);

  const messages = useMemo<Message[]>(() => {
    const targetLang = getLanguage(language).code as SupportedLangCode;
    return rawMessages.map(m => {
      if (!needsTranslation(m.text, targetLang, m.sourceLang)) return m;
      const translated = txMap[txCacheKey(targetLang, m.text)];
      return translated ? { ...m, text: translated } : m;
    });
  }, [rawMessages, txMap, language]);

  // ---------------------------------------------------------------- voice output (single source of truth)
  useEffect(() => {
    const syncFromStorage = () => {
      const on = voiceEnabled();
      setAutoPlayVoice(on);
      if (!on) {
        stopVoice();
        setIsSpeaking(false);
        setMouthOpen(false);
      }
    };
    syncFromStorage();

    // Hydrate from server preferences only if no explicit local value has been set yet
    let cancelled = false;
    (async () => {
      try {
        if (typeof localStorage !== "undefined" && localStorage.getItem(VOICE_ENABLED_KEY) !== null) return;
        if (Date.now() - getLastLocalVoiceChange() < 3000) return;
        const res = await fetch("/api/preferences");
        if (!res.ok || cancelled) return;
        const data = await res.json().catch(() => null);
        if (cancelled || Date.now() - getLastLocalVoiceChange() < 3000) return;
        if (typeof data?.preferences?.voiceEnabled === "boolean") {
          setVoiceEnabled(data.preferences.voiceEnabled, { syncRemote: false });
        }
      } catch { /* ignore */ }
    })();

    const onToggle = (e: any) => {
      const enabled = typeof e?.detail?.enabled === "boolean" ? e.detail.enabled : voiceEnabled();
      setAutoPlayVoice(enabled);
      if (!enabled) {
        stopVoice();
        setIsSpeaking(false);
        setMouthOpen(false);
      }
    };

    // Voices load asynchronously in Chrome
    if (speechSupported()) window.speechSynthesis.getVoices();
    window.addEventListener("storage", syncFromStorage);
    window.addEventListener("sakhi-voice-toggled", onToggle);
    const onLangChanged = () => {
      if (recognizerRef.current) {
        recognizerRef.current.stop();
        recognizerRef.current = null;
      }
    };
    window.addEventListener("sakhi-language-changed", onLangChanged);
    return () => {
      cancelled = true;
      window.removeEventListener("storage", syncFromStorage);
      window.removeEventListener("sakhi-voice-toggled", onToggle);
      window.removeEventListener("sakhi-language-changed", onLangChanged);
      stopVoice();
      recognizerRef.current?.stop();
    };
  }, []);

  // Mouth follows word boundaries; voices without boundary events get a gentle flap
  useEffect(() => {
    if (!isSpeaking) { setMouthOpen(false); return; }
    const timer = setInterval(() => {
      if (Date.now() - lastWordRef.current > 500) setMouthOpen(prev => (Math.random() > 0.35 ? !prev : prev));
    }, 160);
    return () => clearInterval(timer);
  }, [isSpeaking]);

  const toggleAutoPlayVoice = useCallback(() => {
    const next = !voiceEnabled();
    setAutoPlayVoice(next);
    if (!next) {
      stopVoice();
      setIsSpeaking(false);
      setMouthOpen(false);
    }
    setVoiceEnabled(next, { syncRemote: true });
  }, []);

  const stopSpeaking = useCallback(() => {
    stopVoice();
    setIsSpeaking(false);
    setMouthOpen(false);
  }, []);

  const startListening = useCallback(() => {
    setVoiceError(null);
    if (!recognitionSupported()) {
      setVoiceError(t("chat.voiceInputUnsupported"));
      return;
    }
    if (!recognizerRef.current) {
      recognizerRef.current = createRecognizer({
        onInterim: setInterim,
        onFinal: text => { setInterim(""); sendRef.current(text, true); },
        onError: msg => { setVoiceError(msg); setHandsFreeState(false); },
        onEnd: () => { setListening(false); setInterim(""); },
      });
    }
    stopVoice();
    setIsSpeaking(false);
    setListening(true);
    recognizerRef.current?.start();
  }, [t]);

  const stopListening = useCallback(() => { recognizerRef.current?.stop(); setListening(false); }, []);
  const toggleListening = useCallback(() => (listening ? stopListening() : startListening()), [listening, startListening, stopListening]);

  const say = useCallback(async (text: string, viaVoice: boolean) => {
    if (!voiceEnabled()) {
      if (viaVoice && handsFreeRef.current) setTimeout(() => startListening(), 400);
      return;
    }
    await speak(text, {
      onStart: () => {
        if (voiceEnabled()) setIsSpeaking(true);
      },
      onEnd: () => {
        setIsSpeaking(false);
        setMouthOpen(false);
      },
      onWord: () => {
        lastWordRef.current = Date.now();
        setMouthOpen(true);
        setTimeout(() => setMouthOpen(false), 110);
      },
    });
    setIsSpeaking(false);
    // Hands-free: listen again after Sakhi finishes
    if (viaVoice && handsFreeRef.current) setTimeout(() => startListening(), 350);
  }, [startListening]);

  const setHandsFree = useCallback((on: boolean) => {
    setHandsFreeState(on);
    if (on) startListening();
    else stopListening();
  }, [startListening, stopListening]);

  // ---------------------------------------------------------------- sending
  const sendMessage = useCallback(async (raw: string, viaVoice = false) => {
    const text = raw.trim();
    if (!text) return;
    if (voiceEnabled()) primeAudio(); // still inside the click/keypress, so the reply's audio isn't blocked
    const activeLang = getLanguage(language);
    const activeLangCode = activeLang.code as SupportedLangCode;
    const prior = rawMessagesRef.current;
    setRawMessages(prev => [
      ...prev,
      { id: newId(), role: "user", text, at: new Date().toISOString(), sourceLang: activeLangCode },
    ]);
    setIsLoading(true);
    let name: string | undefined;
    try { name = localStorage.getItem("sakhi_preferred_name") || profileName; } catch { name = profileName; }

    try {
      const res = await fetch(ENDPOINT[mode], {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          prompt: text,
          userName: name,
          lang: activeLang.bcp47,
          // Only needed when the server can't store history itself
          history: serverStores ? undefined : prior.slice(-10).map(m => ({ role: m.role, text: m.text })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      const reply: string = data.reply || t("chat.connectionError");
      const replyLangCode: SupportedLangCode = data.engine === "offline" && activeLangCode !== "en" ? "en" : activeLangCode;
      setRawMessages(prev => [
        ...prev,
        { id: newId(), role: "assistant", text: reply, engine: data.engine, at: new Date().toISOString(), sourceLang: replyLangCode },
      ]);
      setNotice(data.notice || null);
      const updates: any[] = Array.isArray(data.chartUpdates) ? data.chartUpdates : data.updatedChartData ? [data.updatedChartData] : [];
      updates.forEach(u => {
        try { chartRef.current?.(u); } catch (e) { console.error(e); }
        try { window.dispatchEvent(new CustomEvent('sakhi-chart-update', { detail: u })); } catch { /* ignore */ }
      });
      setIsLoading(false);
      say(reply, viaVoice);
    } catch {
      const reply = t("chat.connectionErrorCheck");
      setRawMessages(prev => [
        ...prev,
        { id: newId(), role: "assistant", text: reply, engine: "offline", at: new Date().toISOString(), sourceLang: activeLangCode },
      ]);
      setIsLoading(false);
      say(reply, false);
    }
  }, [mode, profileName, serverStores, say, language, t]);
  sendRef.current = sendMessage;

  const clearChat = useCallback(async () => {
    stopVoice();
    setIsSpeaking(false);
    setMouthOpen(false);
    setRawMessages([]);
    setNotice(null);
    try { localStorage.removeItem(localKey(mode)); } catch { /* ignore */ }
    try { await fetch(`/api/chat-history?mode=${mode}`, { method: "DELETE" }); } catch { /* ignore */ }
  }, [mode]);

  return {
    messages, isLoading, isTranslatingHistory, sendMessage, clearChat, notice,
    autoPlayVoice, toggleAutoPlayVoice, isSpeaking, stopSpeaking, mouthOpen,
    listening, toggleListening, interim, voiceError, clearVoiceError: () => setVoiceError(null),
    handsFree, setHandsFree, micSupported,
    speakText: (text: string) => say(text, false),
  };
}

export type SakhiChat = ReturnType<typeof useSakhiChat>;
