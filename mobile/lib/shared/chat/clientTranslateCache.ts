// GENERATED from frontend/lib/chat/clientTranslateCache.ts by scripts/sync-shared.mjs. Do not edit here.
import { detectLanguageFromScript, type SupportedLangCode } from '../languages';

export const CHAT_TX_CACHE_KEY = 'sakhi_chat_tx_cache_v1';
const MAX_CACHE_ENTRIES = 300;

export function txCacheKey(targetLang: SupportedLangCode, text: string): string {
  return `${targetLang}::${text}`;
}

/**
 * Determines whether a stored message needs translation to display cleanly
 * in `targetLang`, without mutating or re-translating already-matching text.
 */
export function needsTranslation(
  text: string,
  targetLang: SupportedLangCode,
  sourceLang?: SupportedLangCode
): boolean {
  const clean = (text || '').trim();
  if (!clean) return false;
  // Pure numbers, punctuation, or emojis do not need language translation
  if (!/[a-zA-Z\u0900-\u0DFF]/.test(clean)) return false;

  const detected = detectLanguageFromScript(clean);
  if (detected !== null) {
    // Hindi and Marathi share Devanagari script
    if (detected === 'hi' && targetLang === 'mr') {
      return sourceLang ? sourceLang !== 'mr' : true;
    }
    return detected !== targetLang;
  }

  // Latin script (English or Romanized text)
  if (targetLang === 'en') {
    return Boolean(sourceLang && sourceLang !== 'en');
  }
  return true;
}

export function loadLocalTxCache(): Record<string, string> {
  try {
    if (typeof localStorage === 'undefined') return {};
    const raw = localStorage.getItem(CHAT_TX_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export function saveLocalTxCache(cache: Record<string, string>): void {
  try {
    if (typeof localStorage === 'undefined') return;
    const entries = Object.entries(cache);
    const trimmed = entries.length > MAX_CACHE_ENTRIES
      ? Object.fromEntries(entries.slice(-MAX_CACHE_ENTRIES))
      : cache;
    localStorage.setItem(CHAT_TX_CACHE_KEY, JSON.stringify(trimmed));
  } catch { /* ignore quota errors */ }
}
