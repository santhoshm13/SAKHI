import { describe, it, expect } from 'vitest';
import { INDIAN_LANGUAGES, detectLanguageFromScript, getLanguage, isRTL } from '@/lib/languages';
import { DICTIONARIES, SUPPORTED_LANGUAGES, getTranslation } from '@/lib/translations';
import { languageRule, replyLang } from '@/lib/chat/language';
import { ruleScope, scopeRedirect } from '@/lib/chat/scope';
import { splitSentences } from '@/lib/voice';

function collectLeafKeys(obj: Record<string, any>, prefix = ''): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      out.push(...collectLeafKeys(v, path));
    } else if (typeof v === 'string') {
      out.push([path, v]);
    }
  }
  return out;
}

function extractPlaceholders(s: string): string[] {
  return [...s.matchAll(/\{([a-zA-Z0-9_]+)\}/g)].map(m => m[1]).sort();
}

describe('Odia (or / ଓଡ଼ିଆ) language integration', () => {
  it('registers all 9 languages including Odia in canonical order', () => {
    const expectedCodes = ['en', 'ta', 'hi', 'te', 'ml', 'kn', 'bn', 'mr', 'or'];
    expect(INDIAN_LANGUAGES.map(l => l.code)).toEqual(expectedCodes);
    expect(SUPPORTED_LANGUAGES.map(l => l.code)).toEqual(expectedCodes);

    const orLang = getLanguage('or');
    expect(orLang.code).toBe('or');
    expect(orLang.bcp47).toBe('or-IN');
    expect(orLang.name).toBe('Odia');
    expect(orLang.nativeName).toBe('ଓଡ଼ିଆ');
    expect(orLang.script).toBe('Odia');
    expect(isRTL('or')).toBe(false);
    expect(getLanguage('or-IN').code).toBe('or');
  });

  it('has 100% leaf key parity and placeholder parity across ALL 9 languages vs en', () => {
    const enLeaves = collectLeafKeys(DICTIONARIES.en);
    const nonEnLangs = SUPPORTED_LANGUAGES.filter(l => l.code !== 'en');
    const missingOrEmpty: string[] = [];
    const mismatchedPlaceholders: string[] = [];

    for (const lang of nonEnLangs) {
      const dict = DICTIONARIES[lang.code] as Record<string, any>;
      for (const [keyPath, enVal] of enLeaves) {
        const val = keyPath.split('.').reduce<any>((acc, k) => (acc ? acc[k] : undefined), dict);
        if (typeof val !== 'string' || !val.trim()) {
          missingOrEmpty.push(`${lang.code}:${keyPath}`);
          continue;
        }
        const enVars = extractPlaceholders(enVal);
        const langVars = extractPlaceholders(val);
        if (JSON.stringify(enVars) !== JSON.stringify(langVars)) {
          mismatchedPlaceholders.push(`${lang.code}:${keyPath}: expected [${enVars.join(',')}] got [${langVars.join(',')}]`);
        }
      }
    }

    expect(missingOrEmpty).toEqual([]);
    expect(mismatchedPlaceholders).toEqual([]);
  });

  it('uses Odia Unicode script across all core user-facing UI namespaces', () => {
    const odiaScript = /[\u0B00-\u0B7F]/;
    const coreNamespaces = [
      'common', 'auth', 'header', 'tabs', 'cycle', 'pregnancy', 'chat',
      'settings', 'menu', 'consent', 'checkin', 'landing', 'onboarding', 'triage',
    ];
    for (const ns of coreNamespaces) {
      const leaves = collectLeafKeys((DICTIONARIES.or as any)[ns], ns);
      const withOdia = leaves.filter(([, v]) => odiaScript.test(v));
      expect(withOdia.length, `namespace ${ns} should contain Odia translations`).toBeGreaterThan(0);
    }
    expect(getTranslation('or', 'auth.signIn')).toMatch(odiaScript);
    expect(getTranslation('or', 'auth.createAccount')).toMatch(odiaScript);
    expect(getTranslation('or', 'common.save')).toMatch(odiaScript);
    expect(getTranslation('or', 'header.herMode')).toMatch(odiaScript);
    expect(getTranslation('or', 'header.momMode')).toMatch(odiaScript);
  });

  it('handles Odia script detection, chatbot language rules, topic scope, and danda sentence splitting', () => {
    expect(detectLanguageFromScript('ମୋ ପେଟ କାମୁଡ଼ୁଛି')).toBe('or');
    expect(replyLang('or', 'hello')).toBe('or');
    expect(replyLang('', 'ମୋ ମୁଣ୍ଡ ବୁଲାଉଛି')).toBe('or');

    const rule = languageRule('or');
    expect(rule).toContain('Odia (ଓଡ଼ିଆ)');
    expect(rule).toContain('Odia script');

    expect(ruleScope('ନମସ୍କାର')?.reason).toBe('smalltalk');
    expect(ruleScope('ଦୟାକରି ମୋତେ କହନ୍ତୁ')).toBeNull();
    expect(scopeRedirect('or', 'Asha')).toMatch(/^Asha, .*[\u0B00-\u0B7F]/);

    expect(splitSentences('ଆଜି ଆପଣ କେମିତି ଅଛନ୍ତି। ଦୟାକରି ପାଣି ପିଅନ୍ତୁ।')).toEqual([
      'ଆଜି ଆପଣ କେମିତି ଅଛନ୍ତି।',
      'ଦୟାକରି ପାଣି ପିଅନ୍ତୁ।',
    ]);
  });
});
