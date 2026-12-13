import { getLanguage, type SupportedLangCode } from '@/lib/languages';
import { executeGeminiWithAutoSwitch, getGeminiKeyPool } from '@/lib/gemini';
import { readDoc, type Owner } from '@/lib/store';
import { localChat, localLlmConfigured } from './localLlm';

export interface TranslateItem {
  key: string;
  role: 'user' | 'assistant';
  text: string;
}

export interface TranslateResult {
  translations: Record<string, string>;
  engine: 'cache' | 'gemini' | 'local' | 'none';
  notice?: 'private' | 'no-consent' | 'no-key' | 'unavailable';
}

const FALLBACK_MODEL = 'gemini-3.5-flash-lite';
const CHUNK_SIZE = 20;
const MAX_SERVER_CACHE = 500;

const serverCache = new Map<string, string>();

const cacheKey = (lang: SupportedLangCode, role: 'user' | 'assistant', text: string) =>
  `${lang}::${role}::${text}`;

function setServerCache(key: string, value: string) {
  if (serverCache.size >= MAX_SERVER_CACHE) {
    const oldest = serverCache.keys().next().value;
    if (oldest !== undefined) serverCache.delete(oldest);
  }
  serverCache.set(key, value);
}

const isModelMissing = (err: any) =>
  /not found|404|is not supported|unknown model/i.test(String(err?.message || err));

function extractJsonTranslations(raw: string): Array<{ idx?: string; key?: string; text?: string }> {
  const cleaned = String(raw || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  if (!cleaned) return [];
  try {
    const parsed = JSON.parse(cleaned);
    if (Array.isArray(parsed)) return parsed;
    if (Array.isArray(parsed?.translations)) return parsed.translations;
    return [];
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start >= 0 && end > start) {
      try {
        const parsed = JSON.parse(cleaned.slice(start, end + 1));
        if (Array.isArray(parsed?.translations)) return parsed.translations;
      } catch { /* ignore */ }
    }
    return [];
  }
}

function buildTranslationPrompt(items: TranslateItem[], targetLang: SupportedLangCode): string {
  const lang = getLanguage(targetLang);
  const langDisplay = `${lang.name} (${lang.nativeName})`;
  const scriptRule =
    lang.code === 'en'
      ? 'Write naturally in warm, clear Indian English.'
      : `Write exclusively in ${langDisplay} using ${lang.script} script. Never transliterate into Latin letters.`;

  const indexedItems = items.map((it, idx) => ({
    idx: String(idx),
    role: it.role,
    text: it.text,
  }));

  return `You are translating an existing women's health chat conversation into ${langDisplay} for the SAKHI app.
${scriptRule}

STRICT RULES:
1. Preserve the exact meaning, speaker perspective ("user" is first-person speaking to Sakhi; "assistant" is Sakhi speaking warmly to the user), and markdown formatting (**bold**, "- " bullets).
2. Keep all numbers, measurements, dates, ages, and helpline numbers unchanged (e.g., 120/80 mmHg, 28 days, 112, 108, 104, 14416).
3. Keep brand names ("Sakhi", "ASHA") natural in context; keep common medical loanwords (BP, PCOS, PMS, Iron, Folic Acid, Scan) understandable in ${lang.name}.
4. If an item is already completely in ${lang.name}, return it cleanly in ${lang.name}.
5. Translate EVERY item (both user and assistant). Return ONLY a valid JSON object of the exact shape:
{"translations":[{"idx":"0","text":"<translated text>"}]}

INPUT ITEMS:
${JSON.stringify(indexedItems)}`;
}

async function translateBatchGemini(
  items: TranslateItem[],
  targetLang: SupportedLangCode
): Promise<Record<string, string>> {
  const prompt = buildTranslationPrompt(items, targetLang);
  const preferredModel = process.env.GEMINI_MODEL || FALLBACK_MODEL;

  const callModel = async (ai: any, model: string) => {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        temperature: 0.1,
        maxOutputTokens: 4096,
        responseMimeType: 'application/json',
      },
    });
    return String(response.text || '');
  };

  const rawText = await executeGeminiWithAutoSwitch(async (ai) => {
    try {
      return await callModel(ai, preferredModel);
    } catch (err) {
      if (preferredModel !== FALLBACK_MODEL && isModelMissing(err)) {
        return callModel(ai, FALLBACK_MODEL);
      }
      throw err;
    }
  });

  const parsed = extractJsonTranslations(rawText);
  const out: Record<string, string> = {};

  for (let i = 0; i < parsed.length; i++) {
    const entry = parsed[i];
    const idxNum = entry?.idx !== undefined ? Number(entry.idx) : NaN;
    const item = Number.isInteger(idxNum) && items[idxNum]
      ? items[idxNum]
      : (typeof entry?.key === 'string' && items.find(it => it.key === entry.key)) || items[i];
    const translated = typeof entry?.text === 'string' ? entry.text.trim() : '';
    if (item && translated) {
      out[item.key] = translated;
    }
  }
  return out;
}

export async function translateChatMessages(opts: {
  items: TranslateItem[];
  targetLang: string;
  owner?: Owner;
}): Promise<TranslateResult> {
  const lang = getLanguage(opts.targetLang);
  const targetLang = lang.code as SupportedLangCode;
  const translations: Record<string, string> = {};
  const pending: TranslateItem[] = [];

  for (const item of opts.items) {
    const cleanText = String(item.text || '').trim();
    if (!cleanText || !item.key) continue;
    const cKey = cacheKey(targetLang, item.role, cleanText);
    const hit = serverCache.get(cKey);
    if (hit) {
      translations[item.key] = hit;
    } else {
      pending.push({ key: item.key, role: item.role, text: cleanText.slice(0, 2000) });
    }
  }

  if (pending.length === 0) {
    return { translations, engine: Object.keys(translations).length ? 'cache' : 'none' };
  }

  const consent = opts.owner
    ? await readDoc<any>('consent', null, opts.owner).catch(() => null)
    : null;

  let notice: TranslateResult['notice'];
  if (consent?.aiProcessing === false) notice = 'no-consent';
  else if (consent?.privateMode === true) notice = 'private';
  else if (getGeminiKeyPool().length === 0) notice = 'no-key';

  if (!notice) {
    try {
      for (let i = 0; i < pending.length; i += CHUNK_SIZE) {
        const slice = pending.slice(i, i + CHUNK_SIZE);
        const batchOut = await translateBatchGemini(slice, targetLang);
        for (const item of slice) {
          const translated = batchOut[item.key];
          if (translated) {
            translations[item.key] = translated;
            setServerCache(cacheKey(targetLang, item.role, item.text), translated);
          }
        }
      }
      return { translations, engine: 'gemini' };
    } catch (err: any) {
      console.warn('[chat-translate] Gemini translation failed:', err?.message || err);
      notice = 'unavailable';
    }
  }

  if (notice !== 'no-consent' && localLlmConfigured()) {
    try {
      const localPrompt = buildTranslationPrompt(pending.slice(0, CHUNK_SIZE), targetLang);
      const localRes = await localChat([{ role: 'user', content: localPrompt }]);
      const parsed = extractJsonTranslations(localRes || '');
      for (let i = 0; i < parsed.length; i++) {
        const entry = parsed[i];
        const key = typeof entry?.key === 'string' && entry.key ? entry.key : pending[i]?.key;
        const translated = typeof entry?.text === 'string' ? entry.text.trim() : '';
        const src = pending.find(p => p.key === key);
        if (key && translated && src) {
          translations[key] = translated;
          setServerCache(cacheKey(targetLang, src.role, src.text), translated);
        }
      }
      if (Object.keys(translations).length > 0) {
        return { translations, engine: 'local', notice };
      }
    } catch { /* fall through */ }
  }

  return { translations, engine: Object.keys(translations).length ? 'cache' : 'none', notice };
}
