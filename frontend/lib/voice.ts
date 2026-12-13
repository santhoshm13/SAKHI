"use client";
/**
 * Voice Subsystem for SAKHI:
 * 1. Gemini AI HD Voice Player (Web Audio API PCM 24kHz stream playback)
 * 2. Browser Speech Synthesis Fallback (for Tier 2 regional languages / offline)
 * 3. High-Accuracy Speech Recognition with automatic BCP-47 locale binding for all 23 Indian languages
 * 4. Immediate Barge-in / Interruption Support
 */

import { INDIAN_LANGUAGES, getLanguage, LanguageInfo } from '@/lib/languages';

export const VOICE_ENABLED_KEY = 'sakhi_voice_enabled';
export const VOICE_LANG_KEY = 'sakhi_voice_lang';
export const VOICE_PREFERRED_LANG_KEY = 'sakhi_preferred_language';
export const VOICE_STYLE_KEY = 'sakhi_voice_style';

export const VOICE_LANGS = INDIAN_LANGUAGES.map(l => ({
  code: l.bcp47,
  langCode: l.code,
  label: `${l.nativeName} (${l.name})`,
  name: l.name,
  nativeName: l.nativeName,
  tier: l.voiceTier,
}));

const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };

export function getVoiceLang(): string {
  const preferred = read(VOICE_PREFERRED_LANG_KEY);
  if (preferred) {
    return getLanguage(preferred).bcp47;
  }
  const v = read(VOICE_LANG_KEY);
  if (v) {
    return getLanguage(v).bcp47;
  }
  return 'en-IN';
}

export function getSelectedLanguageCode(): string {
  const preferred = read(VOICE_PREFERRED_LANG_KEY) || read(VOICE_LANG_KEY);
  return getLanguage(preferred).code;
}

export const voiceEnabled = () => read(VOICE_ENABLED_KEY) !== 'false';
export const speechSupported = () => typeof window !== 'undefined' && 'speechSynthesis' in window;
export const recognitionSupported = () =>
  typeof window !== 'undefined' && Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

let lastLocalVoiceChange = 0;
export const getLastLocalVoiceChange = () => lastLocalVoiceChange;

/**
 * Single source of truth for updating the voice auto-play / mute preference.
 * Immediately stops any active speech when muting and broadcasts the change synchronously.
 */
export function setVoiceEnabled(enabled: boolean, opts: { syncRemote?: boolean } = {}): boolean {
  lastLocalVoiceChange = Date.now();
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(VOICE_ENABLED_KEY, String(enabled));
    }
  } catch { /* ignore */ }

  if (!enabled) {
    stopSpeaking();
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('sakhi-voice-toggled', { detail: { enabled } }));
  }

  if (opts.syncRemote !== false && typeof fetch === 'function') {
    fetch('/api/preferences', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ voiceEnabled: enabled }),
    }).catch(() => { /* ignore network errors */ });
  }

  return enabled;
}

/** Clean text for speech synthesis: strips markdown, formatting, emoji, and urls. */
export function cleanForSpeech(text: string): string {
  return text
    .replace(/https?:\/\/\S+/g, '')
    .replace(/[*_`#>~]+/g, '')
    .replace(/^\s*[-•]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    .replace(/\p{Extended_Pictographic}|️|‍/gu, '')
    .replace(/\s*\n+\s*/g, '. ')
    .replace(/\.{2,}/g, '.')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/** Split into sentences for browser speech fallback. */
export function splitSentences(text: string): string[] {
  const parts = text.match(/[^.!?।]+[.!?।]*/g) || [text];
  const out: string[] = [];
  for (const raw of parts) {
    let s = raw.trim();
    if (!s) continue;
    while (s.length > 180) {
      const cut = s.lastIndexOf(',', 180) > 60 ? s.lastIndexOf(',', 180) + 1 : s.lastIndexOf(' ', 180);
      out.push(s.slice(0, cut > 0 ? cut : 180).trim());
      s = s.slice(cut > 0 ? cut : 180).trim();
    }
    if (s) out.push(s);
  }
  return out;
}

export type VoiceStyle = 'girl' | 'woman';
export const VOICE_STYLES: { code: VoiceStyle; label: string }[] = [
  { code: 'girl', label: 'Young girl' },
  { code: 'woman', label: 'Woman' },
];
export const getVoiceStyle = (): VoiceStyle => (read(VOICE_STYLE_KEY) === 'woman' ? 'woman' : 'girl');

const PREFERRED = /neerja|heera|veena|kalpana|swara|lekha|pallavi|shruti|google हिन्दी|google தமிழ்|google বাংলা|sonia|libby|aria|jenny|female/i;
const norm = (l: string) => l.replace('_', '-').toLowerCase();

export function pickVoice(lang: string, style: VoiceStyle = 'woman'): SpeechSynthesisVoice | null {
  if (!speechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const exact = voices.filter(v => norm(v.lang) === lang.toLowerCase());
  const family = voices.filter(v => norm(v.lang).split('-')[0] === lang.toLowerCase().split('-')[0]);
  if (exact.length || family.length) {
    const pool = exact.length ? exact : family;
    return pool.find(v => PREFERRED.test(v.name) && /natural|online/i.test(v.name)) || pool.find(v => PREFERRED.test(v.name)) || pool[0];
  }
  // If target language is English, find best English voice
  if (norm(lang).startsWith('en')) {
    const english = voices.filter(v => norm(v.lang).startsWith('en'));
    return english.find(v => PREFERRED.test(v.name)) || voices[0] || null;
  }
  // For non-English target languages, NEVER fall back to an English voice!
  return null;
}

function delivery(style: VoiceStyle, voice: SpeechSynthesisVoice | null) {
  if (style === 'woman') return { pitch: 1.05, rate: 0.97 };
  return { pitch: 1.25, rate: 1.02 };
}

// ------------------------------------------------------------ Web Audio Context for Gemini PCM
let audioCtx: AudioContext | null = null;
let currentSourceNode: AudioBufferSourceNode | null = null;
let session = 0;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx || audioCtx.state === 'closed') {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/** Stop any currently playing audio immediately (instant barge-in). */
export function stopSpeaking() {
  session++;
  if (currentSourceNode) {
    try {
      currentSourceNode.stop();
      currentSourceNode.disconnect();
    } catch {
      // ignore
    }
    currentSourceNode = null;
  }
  if (speechSupported()) {
    try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
  }
}

/** Decode base64 16-bit PCM little-endian audio into an AudioBuffer. */
function decodePcmToBuffer(ctx: AudioContext, base64Pcm: string, sampleRate = 24000): AudioBuffer {
  const binaryString = atob(base64Pcm);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }

  // 16-bit PCM is 2 bytes per sample
  const numSamples = Math.floor(len / 2);
  const audioBuffer = ctx.createBuffer(1, numSamples, sampleRate);
  const channelData = audioBuffer.getChannelData(0);
  const dataView = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  for (let i = 0; i < numSamples; i++) {
    const int16 = dataView.getInt16(i * 2, true); // little-endian
    channelData[i] = int16 / 32768.0; // normalize to [-1.0, 1.0]
  }

  return audioBuffer;
}

/** Play high-fidelity Gemini AI spoken audio via Web Audio API. */
function playGeminiAudio(
  base64Pcm: string,
  sampleRate: number = 24000,
  handlers: { onStart?: () => void; onEnd?: () => void; onWord?: () => void } = {}
): Promise<void> {
  const ctx = getAudioContext();
  if (!ctx) return Promise.resolve();

  return new Promise(resolve => {
    try {
      const audioBuffer = decodePcmToBuffer(ctx, base64Pcm, sampleRate);
      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(ctx.destination);
      currentSourceNode = source;

      handlers.onStart?.();

      // Mouth animation pulse
      const pulseInterval = setInterval(() => {
        handlers.onWord?.();
      }, 120);

      source.onended = () => {
        clearInterval(pulseInterval);
        currentSourceNode = null;
        handlers.onEnd?.();
        resolve();
      };

      source.start();
    } catch (e) {
      console.warn('Could not play Gemini PCM audio buffer:', e);
      handlers.onEnd?.();
      resolve();
    }
  });
}

/** Browser speech synthesis fallback (Tier 2 languages or offline). */
function speakBrowser(
  text: string,
  handlers: { onStart?: () => void; onEnd?: () => void; onWord?: () => void } = {}
): Promise<void> {
  if (!voiceEnabled() || !speechSupported()) {
    handlers.onEnd?.();
    return Promise.resolve();
  }
  const mine = ++session;
  const lang = getVoiceLang();
  const style = getVoiceStyle();
  const voice = pickVoice(lang, style);
  if (!voice && !norm(lang).startsWith('en')) {
    // Unsupported voice locale in user's browser: handle gracefully without speaking in wrong language
    handlers.onEnd?.();
    return Promise.resolve();
  }
  const { pitch, rate } = delivery(style, voice);
  const chunks = splitSentences(cleanForSpeech(text));
  if (!chunks.length) return Promise.resolve();

  return new Promise(resolve => {
    let started = false;
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      if (mine === session) handlers.onEnd?.();
      resolve();
    };

    chunks.forEach((chunk, i) => {
      const u = new SpeechSynthesisUtterance(chunk);
      if (voice) u.voice = voice;
      u.lang = voice?.lang || lang;
      u.rate = rate;
      u.pitch = pitch;
      u.volume = 1;
      u.onstart = () => {
        if (!started && mine === session) {
          started = true;
          handlers.onStart?.();
        }
      };
      u.onboundary = (e: any) => {
        if (mine === session && (!e.name || e.name === 'word')) handlers.onWord?.();
      };
      u.onerror = () => { if (i === chunks.length - 1 || mine !== session) finish(); };
      u.onend = () => { if (i === chunks.length - 1 || mine !== session) finish(); };
      window.speechSynthesis.speak(u);
    });

    const guard = setInterval(() => {
      if (mine !== session || !window.speechSynthesis.speaking) {
        clearInterval(guard);
        if (mine !== session) finish();
      }
    }, 1000);
  });
}

/**
 * Unlock audio while we are still inside the user's click/keypress. Browsers block
 * an AudioContext created later (after the chat request), which delays or mutes the voice.
 */
export function primeAudio() {
  getAudioContext();
}

/**
 * Pieces for the HD voice: the first sentence alone (short, so its audio comes back fast
 * and Sakhi starts talking), then the rest grouped to ~280 chars to keep the request count low.
 */
export function speechChunks(text: string): string[] {
  const sentences = splitSentences(cleanForSpeech(text));
  if (!sentences.length) return [];
  const out = [sentences[0]];
  for (const s of sentences.slice(1)) {
    const last = out.length - 1;
    if (last > 0 && out[last].length + s.length < 280) out[last] += ' ' + s;
    else out.push(s);
  }
  return out;
}

// Languages the server said have no HD voice (no key / assisted tier): skip the round trip next time.
const noHdVoice = new Set<string>();

/**
 * Unified speak function:
 * Gemini HD voice via `/api/voice/speak`, one sentence-sized chunk at a time: the first chunk
 * plays as soon as it arrives while the next is already being synthesised.
 * Falls back to browser synthesis for Tier 2 languages, missing keys or network errors.
 */
export async function speak(
  text: string,
  handlers: { onStart?: () => void; onEnd?: () => void; onWord?: () => void } = {}
): Promise<void> {
  if (!voiceEnabled()) {
    handlers.onEnd?.();
    return;
  }
  stopSpeaking();
  const mine = session;
  const langCode = getSelectedLanguageCode();
  if (noHdVoice.has(langCode)) return speakBrowser(text, handlers);

  const chunks = speechChunks(text);
  if (!chunks.length) return;
  getAudioContext(); // before any await, so a direct click still counts as the user gesture

  const requests: Promise<any>[] = [];
  const fetchChunk = (i: number) => {
    if (i >= chunks.length) return;
    requests[i] ??= fetch('/api/voice/speak', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: chunks[i], lang: langCode, voiceName: 'Kore' }),
    })
      .then(r => r.json())
      .catch(() => ({}));
  };

  fetchChunk(0);
  fetchChunk(1);
  let started = false;
  for (let i = 0; i < chunks.length; i++) {
    const data = await requests[i];
    if (mine !== session || !voiceEnabled()) {
      if (started) handlers.onEnd?.();
      return; // interrupted or muted mid-fetch
    }
    if (!(data?.ok && data.audioBase64)) {
      if (data?.reason === 'no_key' || data?.reason === 'assisted_tier') noHdVoice.add(langCode);
      // Say what is left with the browser voice
      const rest = chunks.slice(i).join(' ');
      return speakBrowser(rest, started ? { onWord: handlers.onWord, onEnd: handlers.onEnd } : handlers);
    }
    fetchChunk(i + 1);
    fetchChunk(i + 2);
    await playGeminiAudio(data.audioBase64, data.sampleRate || 24000, {
      onStart: started ? undefined : handlers.onStart,
      onWord: handlers.onWord,
    });
    started = true;
  }
  if (mine === session) handlers.onEnd?.();
}

const MIC_ERRORS: Record<string, string> = {
  'not-allowed': "Microphone access is blocked. Allow it in your browser's site settings, then tap the mic again.",
  'service-not-allowed': 'Voice input is turned off in this browser. You can still type to me.',
  'no-speech': "I didn't hear anything. Tap the mic and try again.",
  'audio-capture': 'No microphone was found on this device.',
  network: 'Voice input needs an internet connection in this browser.',
};

export interface Recognizer { start: () => void; stop: () => void; isListening: () => boolean }

/**
 * Creates speech recognizer bound to the user's active Indian language.
 */
export function createRecognizer(h: {
  onInterim: (text: string) => void;
  onFinal: (text: string) => void;
  onError: (message: string) => void;
  onEnd: () => void;
}): Recognizer | null {
  if (!recognitionSupported()) return null;
  const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  let rec: any = null;
  let finalText = '';
  let active = false;

  return {
    start() {
      stopSpeaking(); // Immediate barge-in on mic press
      try { rec?.abort(); } catch { /* ignore */ }
      rec = new SR();
      rec.lang = getVoiceLang();
      rec.continuous = false;
      rec.interimResults = true;
      finalText = '';
      active = true;

      rec.onresult = (e: any) => {
        let interim = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const r = e.results[i];
          if (r.isFinal) finalText += r[0].transcript;
          else interim += r[0].transcript;
        }
        h.onInterim((finalText + interim).trim());
      };

      rec.onerror = (e: any) => {
        active = false;
        if (e.error !== 'aborted') {
          h.onError(MIC_ERRORS[e.error] || 'Voice input stopped unexpectedly. Please try again.');
        }
      };

      rec.onend = () => {
        active = false;
        const text = finalText.trim();
        if (text) h.onFinal(text);
        h.onEnd();
      };

      try {
        rec.start();
      } catch {
        active = false;
        h.onError('Voice input is busy. Please try again.');
        h.onEnd();
      }
    },
    stop() {
      active = false;
      try { rec?.stop(); } catch { /* ignore */ }
    },
    isListening() {
      return active;
    },
  };
}
