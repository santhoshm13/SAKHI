"use client";

import { useEffect, useMemo, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { getLanguage, type SupportedLangCode } from "@/lib/languages";
import {
  loadLocalTxCache,
  needsTranslation,
  saveLocalTxCache,
  txCacheKey,
} from "@/lib/chat/clientTranslateCache";

interface QueueItem {
  key: string;
  text: string;
  role: "user" | "assistant";
}

// Module-level coalesced translation cache shared across all mounted cards & pages
let sharedCache: Record<string, string> | null = null;
const inFlight = new Set<string>();
const failedKeys = new Set<string>();
const listeners = new Set<() => void>();
const pendingQueue = new Map<SupportedLangCode, Map<string, QueueItem>>();
let flushTimer: ReturnType<typeof setTimeout> | null = null;

function ensureCache(): Record<string, string> {
  if (!sharedCache) sharedCache = loadLocalTxCache();
  return sharedCache;
}

function notifyListeners() {
  for (const l of listeners) l();
}

async function flushQueue() {
  flushTimer = null;
  const entries = [...pendingQueue.entries()];
  pendingQueue.clear();

  for (const [targetLang, itemMap] of entries) {
    const allItems = [...itemMap.values()];
    const slices: QueueItem[][] = [];
    for (let i = 0; i < allItems.length; i += 25) {
      slices.push(allItems.slice(i, i + 25));
    }
    await Promise.all(
      slices.map(async (slice) => {
        try {
          const res = await fetch("/api/chat-translate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ targetLang, items: slice }),
          });
          const data = res.ok ? await res.json().catch(() => null) : null;
          const returned = data?.translations;
          if (returned && typeof returned === "object" && Object.keys(returned).length > 0) {
            const cur = ensureCache();
            const nextCache = { ...cur, ...returned };
            sharedCache = nextCache;
            saveLocalTxCache(nextCache);
            notifyListeners();
          }
          // Only suppress retry on unrecoverable states (private/no-consent/no-key), otherwise allow later attempts
          if (data?.notice === "private" || data?.notice === "no-consent" || data?.notice === "no-key") {
            for (const it of slice) failedKeys.add(it.key);
          }
        } catch {
          // Offline or network error: leave untranslated cleanly
        } finally {
          for (const it of slice) inFlight.delete(it.key);
        }
      })
    );
  }
}

function enqueue(targetLang: SupportedLangCode, items: QueueItem[]) {
  let langMap = pendingQueue.get(targetLang);
  if (!langMap) {
    langMap = new Map();
    pendingQueue.set(targetLang, langMap);
  }
  for (const item of items) {
    inFlight.add(item.key);
    langMap.set(item.key, item);
  }
  if (!flushTimer) {
    flushTimer = setTimeout(() => {
      void flushQueue();
    }, 30);
  }
}

/**
 * Batch-translates an array of dynamic strings (DB records, health advice,
 * reminders, generated summaries) into the active language with caching.
 * Returns a lookup helper `tx(original)` that yields the translated text or `original`.
 */
export function useDynamicTranslations(
  rawTexts: Array<string | null | undefined>,
  role: "user" | "assistant" = "assistant"
) {
  const { language } = useLanguage();
  const targetLang = getLanguage(language).code as SupportedLangCode;
  const [, setVersion] = useState(0);

  useEffect(() => {
    const bump = () => setVersion(v => v + 1);
    listeners.add(bump);
    return () => {
      listeners.delete(bump);
    };
  }, []);

  const uniqueTexts = useMemo(() => {
    const out: string[] = [];
    const seen = new Set<string>();
    for (const raw of rawTexts) {
      const s = typeof raw === "string" ? raw.trim() : "";
      if (!s || seen.has(s)) continue;
      seen.add(s);
      out.push(s);
    }
    return out;
  }, [rawTexts.join("\u0001")]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const cache = ensureCache();
    const toFetch: QueueItem[] = [];
    for (const text of uniqueTexts) {
      if (!needsTranslation(text, targetLang)) continue;
      const key = txCacheKey(targetLang, text);
      if (cache[key] || inFlight.has(key) || failedKeys.has(key)) continue;
      toFetch.push({ key, text, role });
    }
    if (toFetch.length > 0) {
      enqueue(targetLang, toFetch);
    }
  }, [uniqueTexts, targetLang, role]);

  const cache = ensureCache();
  return (text: string | null | undefined): string => {
    if (!text) return "";
    const trimmed = text.trim();
    if (!trimmed || !needsTranslation(trimmed, targetLang)) return text;
    const hit = cache[txCacheKey(targetLang, trimmed)];
    return hit || text;
  };
}
