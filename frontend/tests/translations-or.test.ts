import { describe, expect, it } from "vitest";
import { en } from "@/lib/translations/en";
import { or } from "@/lib/translations/or";
import {
  DICTIONARIES,
  SUPPORTED_LANGUAGES,
  getTranslation,
} from "@/lib/translations";
import {
  INDIAN_LANGUAGES,
  detectLanguageFromScript,
  getLanguage,
} from "@/lib/languages";

function flattenKeys(
  obj: Record<string, unknown>,
  prefix = ""
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      Object.assign(out, flattenKeys(v as Record<string, unknown>, key));
    } else {
      out[key] = String(v ?? "");
    }
  }
  return out;
}

function extractPlaceholders(str: string): string[] {
  return (str.match(/\{[a-zA-Z0-9_]+\}/g) || []).sort();
}

describe("Odia (or / ଓଡ଼ିଆ) localization", () => {
  const enFlat = flattenKeys(en as unknown as Record<string, unknown>);
  const orFlat = flattenKeys(or as unknown as Record<string, unknown>);

  it("has zero missing or extra translation keys compared to en", () => {
    const enKeys = Object.keys(enFlat).sort();
    const orKeys = Object.keys(orFlat).sort();

    const missing = enKeys.filter((k) => !(k in orFlat));
    const extra = orKeys.filter((k) => !(k in enFlat));

    expect(missing).toEqual([]);
    expect(extra).toEqual([]);
  });

  it("has non-empty Odia strings for every key", () => {
    const empty = Object.entries(orFlat)
      .filter(([, v]) => v.trim().length === 0)
      .map(([k]) => k);
    expect(empty).toEqual([]);
  });

  it("preserves all {placeholder} tokens from en", () => {
    const mismatched: Array<{ key: string; en: string[]; or: string[] }> = [];
    for (const [key, enVal] of Object.entries(enFlat)) {
      const enVars = extractPlaceholders(enVal);
      const orVars = extractPlaceholders(orFlat[key] || "");
      if (JSON.stringify(enVars) !== JSON.stringify(orVars)) {
        mismatched.push({ key, en: enVars, or: orVars });
      }
    }
    expect(mismatched).toEqual([]);
  });

  it("registers or in SUPPORTED_LANGUAGES, DICTIONARIES, and INDIAN_LANGUAGES", () => {
    expect(DICTIONARIES.or).toBeDefined();
    expect(SUPPORTED_LANGUAGES.some((l) => l.code === "or" && l.nativeName === "ଓଡ଼ିଆ")).toBe(true);
    expect(INDIAN_LANGUAGES.some((l) => l.code === "or" && l.bcp47 === "or-IN" && l.nativeName === "ଓଡ଼ିଆ")).toBe(true);

    const meta = getLanguage("or");
    expect(meta.code).toBe("or");
    expect(meta.bcp47).toBe("or-IN");
    expect(meta.nativeName).toBe("ଓଡ଼ିଆ");
  });

  it("detects Odia script and resolves translations with interpolation", () => {
    expect(detectLanguageFromScript("ଓଡ଼ିଆ")).toBe("or");
    expect(getTranslation("or", "common.appName")).toBe("ସଖୀ");
    expect(getTranslation("or", "cycle.expectedAgo", { count: 3 })).toContain("3");
  });
});
