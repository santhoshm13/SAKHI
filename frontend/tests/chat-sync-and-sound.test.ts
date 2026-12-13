import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { needsTranslation, txCacheKey } from '@/lib/chat/clientTranslateCache';
import { setVoiceEnabled, voiceEnabled, speak, stopSpeaking, VOICE_ENABLED_KEY } from '@/lib/voice';
import { POST as translatePost } from '@/app/api/chat-translate/route';
import { translateChatMessages } from '@/lib/chat/translate';

// Mock Gemini + store for deterministic server translation tests
vi.mock('@/lib/gemini', () => ({
  getGeminiKeyPool: vi.fn(() => ['test-key']),
  executeGeminiWithAutoSwitch: vi.fn(async (fn: any) => {
    const fakeAi = {
      models: {
        generateContent: vi.fn(async ({ contents }: any) => {
          const match = String(contents).match(/INPUT ITEMS:\n([\s\S]+)$/);
          const items = match ? JSON.parse(match[1]) : [];
          const isTamil = String(contents).includes('Tamil (தமிழ்)');
          const isOdia = String(contents).includes('Odia (ଓଡ଼ିଆ)');
          const prefix = isTamil ? 'தமிழ்: ' : isOdia ? 'ଓଡ଼ିଆ: ' : 'EN: ';
          return {
            text: JSON.stringify({
              translations: items.map((it: any) => ({ key: it.key, text: `${prefix}${it.text}` })),
            }),
          };
        }),
      },
    };
    return fn(fakeAi);
  }),
}));

vi.mock('@/lib/store', () => ({
  getOwner: vi.fn(async () => ({ kind: 'user', key: 'test-owner' })),
  readDoc: vi.fn(async () => null),
}));

describe('Chat history translation & cache logic', () => {
  it('detects when messages need translation across en, ta, hi, mr, and or', () => {
    // English text stays as-is in en, translates for Indic targets
    expect(needsTranslation('I have mild cramps today.', 'en')).toBe(false);
    expect(needsTranslation('I have mild cramps today.', 'ta')).toBe(true);
    expect(needsTranslation('I have mild cramps today.', 'or')).toBe(true);

    // Tamil text skips translation in ta, translates for or and en
    expect(needsTranslation('எனக்கு வயிறு வலிக்கிறது', 'ta')).toBe(false);
    expect(needsTranslation('எனக்கு வயிறு வலிக்கிறது', 'or')).toBe(true);
    expect(needsTranslation('எனக்கு வயிறு வலிக்கிறது', 'en')).toBe(true);

    // Odia text skips translation in or, translates for ta and en
    expect(needsTranslation('ମୋ ପେଟ କାମୁଡ଼ୁଛି', 'or')).toBe(false);
    expect(needsTranslation('ମୋ ପେଟ କାମୁଡ଼ୁଛି', 'ta')).toBe(true);
    expect(needsTranslation('ମୋ ପେଟ କାମୁଡ଼ୁଛି', 'en')).toBe(true);

    // Marathi vs Hindi Devanagari handling
    expect(needsTranslation('मला पोटात दुखत आहे', 'mr', 'mr')).toBe(false);
    expect(needsTranslation('मुझे पेट में दर्द है', 'mr', 'hi')).toBe(true);

    // Pure numbers/emojis don't trigger unnecessary translation
    expect(needsTranslation('120/80 👋', 'or')).toBe(false);
  });

  it('batch translates messages in Gemini and hits server cache on repeat calls', async () => {
    const items = [
      { key: 'k1', role: 'user' as const, text: 'My period is 3 days late' },
      { key: 'k2', role: 'assistant' as const, text: 'Take rest and stay hydrated.' },
    ];

    const first = await translateChatMessages({ items, targetLang: 'ta' });
    expect(first.engine).toBe('gemini');
    expect(first.translations.k1).toBe('தமிழ்: My period is 3 days late');
    expect(first.translations.k2).toBe('தமிழ்: Take rest and stay hydrated.');

    // Repeat request for identical content should resolve from cache without Gemini
    const second = await translateChatMessages({ items, targetLang: 'ta' });
    expect(second.engine).toBe('cache');
    expect(second.translations.k1).toBe('தமிழ்: My period is 3 days late');

    // Odia translation works identically from original English text
    const odia = await translateChatMessages({ items, targetLang: 'or' });
    expect(odia.translations.k1).toBe('ଓଡ଼ିଆ: My period is 3 days late');
    expect(txCacheKey('or', items[0].text)).toBe('or::My period is 3 days late');
  });

  it('POST /api/chat-translate validates input and translates batch', async () => {
    const badReq = new Request('http://localhost/api/chat-translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: [] }),
    });
    const badRes = await translatePost(badReq);
    expect(badRes.status).toBe(400);

    const goodReq = new Request('http://localhost/api/chat-translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        targetLang: 'or',
        items: [{ key: 'm1', role: 'user', text: 'Feeling tired today' }],
      }),
    });
    const goodRes = await translatePost(goodReq);
    expect(goodRes.status).toBe(200);
    const json = await goodRes.json();
    expect(json.translations.m1).toBe('ଓଡ଼ିଆ: Feeling tired today');
  });
});

describe('Sound toggle single source of truth & mute synchronization', () => {
  const storageMap = new Map<string, string>();
  const dispatched: Array<{ type: string; detail: any }> = [];
  const cancelSpy = vi.fn();
  const fetchSpy = vi.fn(async () => ({ ok: true, json: async () => ({}) }));

  beforeEach(() => {
    storageMap.clear();
    dispatched.length = 0;
    cancelSpy.mockClear();
    fetchSpy.mockClear();

    (globalThis as any).localStorage = {
      getItem: (k: string) => (storageMap.has(k) ? storageMap.get(k)! : null),
      setItem: (k: string, v: string) => storageMap.set(k, String(v)),
      removeItem: (k: string) => storageMap.delete(k),
    };
    (globalThis as any).window = {
      dispatchEvent: (ev: any) => {
        dispatched.push({ type: ev.type, detail: ev.detail });
        return true;
      },
      speechSynthesis: {
        cancel: cancelSpy,
        speaking: false,
        getVoices: () => [],
      },
    };
    (globalThis as any).CustomEvent = class {
      type: string;
      detail: any;
      constructor(type: string, init?: any) {
        this.type = type;
        this.detail = init?.detail;
      }
    };
    (globalThis as any).fetch = fetchSpy;
  });

  afterEach(() => {
    stopSpeaking();
    delete (globalThis as any).localStorage;
    delete (globalThis as any).window;
  });

  it('mutes immediately on first call, stops active speech, broadcasts sync event, and persists preference', async () => {
    expect(voiceEnabled()).toBe(true);

    setVoiceEnabled(false);
    expect(voiceEnabled()).toBe(false);
    expect(storageMap.get(VOICE_ENABLED_KEY)).toBe('false');
    expect(cancelSpy).toHaveBeenCalledTimes(1);
    expect(dispatched).toEqual([{ type: 'sakhi-voice-toggled', detail: { enabled: false } }]);
    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/preferences',
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify({ voiceEnabled: false }),
      })
    );

    // Muted speak() must not call /api/voice/speak and must immediately notify onEnd
    fetchSpy.mockClear();
    let ended = false;
    await speak('Hello friend', { onEnd: () => { ended = true; } });
    expect(ended).toBe(true);
    expect(fetchSpy).not.toHaveBeenCalled();

    // Unmute immediately restores state
    setVoiceEnabled(true);
    expect(voiceEnabled()).toBe(true);
    expect(storageMap.get(VOICE_ENABLED_KEY)).toBe('true');
    expect(dispatched.at(-1)).toEqual({ type: 'sakhi-voice-toggled', detail: { enabled: true } });
  });
});
