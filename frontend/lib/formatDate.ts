import { getLanguage } from '@/lib/languages';

const ODIA_WEEKDAYS_LONG = [
  'ରବିବାର', 'ସୋମବାର', 'ମଙ୍ଗଳବାର', 'ବୁଧବାର', 'ଗୁରୁବାର', 'ଶୁକ୍ରବାର', 'ଶନିବାର',
];
const ODIA_WEEKDAYS_SHORT = ['ରବି', 'ସୋମ', 'ମଙ୍ଗଳ', 'ବୁଧ', 'ଗୁରୁ', 'ଶୁକ୍ର', 'ଶନି'];
const ODIA_MONTHS_LONG = [
  'ଜାନୁଆରୀ', 'ଫେବୃଆରୀ', 'ମାର୍ଚ୍ଚ', 'ଅପ୍ରେଲ', 'ମଇ', 'ଜୁନ',
  'ଜୁଲାଇ', 'ଅଗଷ୍ଟ', 'ସେପ୍ଟେମ୍ବର', 'ଅକ୍ଟୋବର', 'ନଭେମ୍ବର', 'ଡିସେମ୍ବର',
];
const ODIA_MONTHS_SHORT = [
  'ଜାନୁ', 'ଫେବୃ', 'ମାର୍ଚ୍ଚ', 'ଅପ୍ରେଲ', 'ମଇ', 'ଜୁନ',
  'ଜୁଲାଇ', 'ଅଗଷ୍ଟ', 'ସେପ୍ଟ', 'ଅକ୍ଟୋ', 'ନଭେ', 'ଡିସେ',
];

/**
 * Formats a Date or ISO string in the active application language.
 * Includes a native Odia calendar fallback in case the browser/WebView ICU bundle
 * lacks `or-IN` weekday/month names and silently falls back to English.
 */
export function formatLocalizedDate(
  input: Date | string | number,
  langCode: string,
  options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }
): string {
  const d = input instanceof Date ? input : new Date(input);
  if (isNaN(d.getTime())) return '';

  const lang = getLanguage(langCode);
  const tz = options.timeZone;
  const formatted = d.toLocaleDateString(lang.bcp47 || 'en-IN', options);

  // If Odia is active and Chromium/WebView fell back to ASCII English words, render native Odia names
  if (lang.code === 'or' && /[A-Za-z]/.test(formatted)) {
    const parts = new Intl.DateTimeFormat('en-US', {
      ...(tz ? { timeZone: tz } : {}),
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      weekday: 'short',
    }).formatToParts(d);
    const get = (type: string) => parts.find(p => p.type === type)?.value || '';
    const mIdx = Math.max(0, Math.min(11, Number(get('month')) - 1));
    const dayNum = get('day');
    const yr = get('year');
    const wkMap: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const wIdx = wkMap[get('weekday')] ?? d.getDay();

    const pieces: string[] = [];
    if (options.weekday) {
      pieces.push(options.weekday === 'long' ? ODIA_WEEKDAYS_LONG[wIdx] : ODIA_WEEKDAYS_SHORT[wIdx]);
    }
    const monthStr = options.month
      ? (options.month === 'long' ? ODIA_MONTHS_LONG[mIdx] : options.month === '2-digit' ? String(mIdx + 1).padStart(2, '0') : ODIA_MONTHS_SHORT[mIdx])
      : '';
    const dayStr = options.day ? dayNum : '';
    const datePart = [dayStr, monthStr, options.year ? yr : ''].filter(Boolean).join(' ');
    if (datePart) pieces.push(datePart);
    return pieces.join(', ') || formatted;
  }

  return formatted;
}

export function formatLocalizedTime(
  input: Date | string | number,
  langCode: string,
  options: Intl.DateTimeFormatOptions = { hour: 'numeric', minute: '2-digit' }
): string {
  const d = input instanceof Date ? input : new Date(input);
  if (isNaN(d.getTime())) return '';
  const lang = getLanguage(langCode);
  return d.toLocaleTimeString(lang.bcp47 || 'en-IN', options);
}
