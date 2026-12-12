# Odia (`or` / ଓଡ଼ିଆ) Localization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add Odia (`or` / `ଓଡ଼ିଆ`) as a fully supported 9th language across the SAKHI Next.js website, matching the existing custom i18n architecture, loading `Noto Sans Oriya` when `lang="or"`, verifying zero missing translation keys, and running the app on localhost.

**Architecture:** The app uses a custom React Context (`LanguageProvider` / `useLanguage` in `frontend/context/LanguageContext.tsx`) backed by `frontend/lib/languages.ts` (`INDIAN_LANGUAGES`, `detectLanguageFromScript`, `getLanguage`) and `frontend/lib/translations/index.ts` (`SUPPORTED_LANGUAGES`, `DICTIONARIES`, `getTranslation`). Each language is a TypeScript dictionary typed against `TranslationSchema` from `frontend/lib/translations/en.ts`. There is no Next.js i18n routing middleware; `<html lang>` is updated dynamically in `LanguageContext.tsx`.

**Tech Stack:** Next.js 15, React 19, TypeScript, Tailwind CSS v4, Vitest, Google Fonts (`Noto Sans Oriya`).

## Global Constraints

- Do NOT replace or break the existing custom i18n setup or any of the 8 existing languages (`en`, `ta`, `hi`, `te`, `ml`, `kn`, `bn`, `mr`).
- Translation file must match the existing TypeScript naming convention: `frontend/lib/translations/or.ts` exporting `or: TranslationSchema`.
- Every key in `frontend/lib/translations/en.ts` must be translated into natural, accurate Odia (`ଓଡ଼ିଆ`), preserving all `{param}` placeholders and formatting tokens intact.
- `<html lang="or">` must be set dynamically when Odia is selected, `Noto Sans Oriya` must be loaded and applied for `lang="or"`, and Odia glyphs/diacritics must not clip or overflow buttons, navbars, or cards.
- Zero missing translation keys compared to `en.ts`, verified by an automated Vitest test, TypeScript typecheck, production build, and live localhost verification.

## Review Focus

- Missing or mismatched `{placeholder}` variables (e.g., `{count}`, `{days}`, `{name}`, `{date}`) between `en.ts` and `or.ts` causing runtime interpolation bugs.
- Exhaustive `Record<SupportedLanguage, ...>` or `Record<ReplyLang, ...>` maps (such as `REDIRECT` in `frontend/lib/chat/scope.ts`) failing TypeScript compilation when `'or'` is added to `SupportedLangCode` / `SupportedLanguage`.
- Odia vowel signs (matras above/below base characters) clipping vertically inside `leading-none`, `overflow-hidden`, or fixed-height buttons/nav pills.
- `LanguageContext.tsx` `normalizeCode()` silently falling back to `'en'` if `'or'` is omitted from its `valid` array.
- `LanguageSelector.tsx` still displaying `"8 Supported Languages"` or missing Odia in search/dropdown.

---

### Task 1: Register Odia (`or`) in Core Language Config, Context, and Component Locale Maps

**Files:**
- Modify: `frontend/lib/languages.ts:1-149`
- Modify: `frontend/context/LanguageContext.tsx:107-112`
- Modify: `frontend/components/LanguageSelector.tsx:145-148`
- Modify: `frontend/lib/chat/scope.ts:95-105`
- Modify: `frontend/components/her/FertilityCalendar.tsx:20-30`
- Modify: `frontend/app/doctor-summary/page.tsx:10-16`
- Modify: `frontend/components/ContractionTimer.tsx:56-62`
- Modify: `frontend/components/her/GoalCard.tsx:24-30`
- Modify: `frontend/components/her/PregnancyTestCard.tsx:15-21`

**Interfaces:**
- Produces: `SupportedLangCode` including `'or'`, `INDIAN_LANGUAGES` entry `{ code: 'or', bcp47: 'or-IN', name: 'Odia', nativeName: 'ଓଡ଼ିଆ', script: 'Oriya', direction: 'ltr', voiceTier: 'live', tierDescription: 'ଓଡ଼ିଆ' }`, `detectLanguageFromScript` recognizing `/[\u0B00-\u0B7F]/` as `'or'`.

- [ ] **Step 1: Update `frontend/lib/languages.ts`**
  Add Odia (`or`, `or-IN`, `Odia`, `ଓଡ଼ିଆ`, `Oriya`, `ltr`, `live`) to `INDIAN_LANGUAGES`, add `'or'` to `SupportedLangCode`, update header comment to 9 Indian languages, and add Odia Unicode block `/[\u0B00-\u0B7F]/` check in `detectLanguageFromScript()`.

- [ ] **Step 2: Update `normalizeCode` in `frontend/context/LanguageContext.tsx`**
  Add `"or"` to the `valid` array in `normalizeCode` so `setLanguage("or")` and persisted `"or"` preferences are not reset to `"en"`.

- [ ] **Step 3: Update `frontend/components/LanguageSelector.tsx`**
  Replace hardcoded `"8 Supported Languages"` with ``{`${INDIAN_LANGUAGES.length} Supported Languages`}`` so the dropdown header reflects 9 languages dynamically.

- [ ] **Step 4: Add `or` to `REDIRECT` in `frontend/lib/chat/scope.ts` and `WEEKDAYS_MAP` in `frontend/components/her/FertilityCalendar.tsx`**
  Add the Odia scope redirect message to `REDIRECT` (`Record<ReplyLang, (name: string) => string>`) and Odia weekday abbreviations `["ସୋ", "ମ", "ବୁ", "ଗୁ", "ଶୁ", "ଶ", "ର"]` to `WEEKDAYS_MAP`.

- [ ] **Step 5: Add `or: "or-IN"` to `getLocale` maps**
  Add `or: "or-IN"` to `getLocale` in `frontend/app/doctor-summary/page.tsx`, `frontend/components/ContractionTimer.tsx`, `frontend/components/her/GoalCard.tsx`, and `frontend/components/her/PregnancyTestCard.tsx`.

---

### Task 2: Create Complete Odia Translation Dictionary (`or.ts`) and Register in `translations/index.ts`

**Files:**
- Create: `frontend/lib/translations/or.ts`
- Modify: `frontend/lib/translations/index.ts:1-41`

**Interfaces:**
- Consumes: `TranslationSchema` from `frontend/lib/translations/en.ts`
- Produces: `or: TranslationSchema`, `SupportedLanguage` including `"or"`, `SUPPORTED_LANGUAGES` entry for Odia, `DICTIONARIES.or`.

- [ ] **Step 1: Create `frontend/lib/translations/or.ts`**
  Translate every section and key from `frontend/lib/translations/en.ts` into natural, accurate Odia (`ଓଡ଼ିଆ`), typed as `export const or: TranslationSchema = { ... }`. Preserve all `{placeholder}` variables (e.g., `{count}`, `{name}`, `{days}`, `{date}`) and punctuation/formatting tokens verbatim.

- [ ] **Step 2: Register `or` in `frontend/lib/translations/index.ts`**
  Import `or` from `./or`, add `"or"` to `SupportedLanguage`, add `{ code: "or", bcp47: "or-IN", name: "Odia", nativeName: "ଓଡ଼ିଆ", direction: "ltr" }` to `SUPPORTED_LANGUAGES`, and add `or` to `DICTIONARIES`.

---

### Task 3: Load `Noto Sans Oriya` Font and Prevent Odia Text Clipping/Overflow

**Files:**
- Modify: `frontend/app/layout.tsx:60-64`
- Modify: `frontend/app/globals.css:69-96`

- [ ] **Step 1: Load `Noto Sans Oriya` in `frontend/app/layout.tsx`**
  Update the Google Fonts `<link>` URL to include `&family=Noto+Sans+Oriya:wght@400;500;600;700`.

- [ ] **Step 2: Apply `Noto Sans Oriya` and safe line-height for `html[lang="or"]` in `frontend/app/globals.css`**
  Add `html[lang="or"]` and `html[lang="or"] body` rules setting `font-family: "Noto Sans Oriya", var(--font-sans);` and ensuring sufficient vertical breathing room / `line-height` so Odia matras do not clip in buttons, navbars, or cards.

- [ ] **Step 3: Audit navbar/button/card styles for Odia overflow**
  Check `frontend/components/sections/Navigation.tsx`, `frontend/components/DashboardHeader.tsx`, and `frontend/components/LanguageSelector.tsx` for any fixed widths or `leading-none` / `truncate` classes that would clip Odia glyphs, and adjust if needed.

---

### Task 4: Automated Verification, Typecheck, Build, and Localhost Run

**Files:**
- Create: `frontend/tests/translations-or.test.ts`

- [ ] **Step 1: Write `frontend/tests/translations-or.test.ts`**
  Write Vitest tests asserting:
  1. `or` has 100% key parity with `en` (zero missing keys, zero extra keys, every leaf value is a non-empty string).
  2. Every `{placeholder}` token present in an `en` string is also present in the corresponding `or` string.
  3. `getTranslation("or", "common.appName")` and `getTranslation("or", "auth.welcome")` return Odia strings.
  4. `getLanguage("or")` returns `{ code: "or", bcp47: "or-IN", nativeName: "ଓଡ଼ିଆ" }` and `detectLanguageFromScript("ଓଡ଼ିଆ")` returns `"or"`.

- [ ] **Step 2: Run Vitest, TypeScript check, and Next.js build**
  Run in `frontend/`:
  - `npm test`
  - `npx tsc --noEmit`
  - `npm run build`
  Expected: All tests pass, zero TypeScript errors, production build succeeds.

- [ ] **Step 3: Start localhost dev server and verify Odia in browser**
  Start `npm run dev` in `frontend/` and verify in the browser that `ଓଡ଼ିଆ (Odia)` appears in the language switcher alongside all 8 existing languages, selecting it updates `<html lang="or">`, applies `Noto Sans Oriya`, translates the UI into Odia, and renders cleanly without clipping or overflow.
