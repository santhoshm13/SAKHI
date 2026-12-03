/**
 * Light or dark, chosen once at launch: her choice in Settings (System, Light or
 * Dark), where System follows the phone's appearance setting.
 *
 * Every colour in the app goes through `themed()`. In light mode it returns the
 * colour untouched. In dark mode it keeps the hue and remaps lightness so the
 * layers keep their order on a dark canvas: page backgrounds become deep plum,
 * cards sit a step lighter (like iOS grouped lists), plum ink becomes soft
 * lavender, and accents are lifted so they still read on dark.
 *
 * Styles are built once at module load, so a mid-session switch can't repaint
 * them. Instead the app holds the launch appearance (native chrome included)
 * until it is next opened.
 */
import * as SecureStore from "expo-secure-store";
import { Appearance, DevSettings, Platform } from "react-native";

export type AppearancePref = "system" | "light" | "dark";
const PREF_KEY = "sakhi_appearance";

// Read synchronously: the palette below is built before the first render
function readPref(): AppearancePref {
  try {
    const v = Platform.OS === "web" ? globalThis.localStorage?.getItem(PREF_KEY) : SecureStore.getItem(PREF_KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system";
  }
}

/** Her choice in Settings, as the app launched with it. */
export const appearancePref: AppearancePref = readPref();

export const isDark = appearancePref === "system" ? Appearance.getColorScheme() === "dark" : appearancePref === "dark";

/**
 * Save a new choice. Web and development builds reload straight away (returns
 * true); a store build applies it the next time Sakhi opens (returns false).
 */
export async function setAppearancePref(pref: AppearancePref): Promise<boolean> {
  try {
    if (Platform.OS === "web") globalThis.localStorage?.setItem(PREF_KEY, pref);
    else await SecureStore.setItemAsync(PREF_KEY, pref);
  } catch {
    return false;
  }
  if (Platform.OS === "web") {
    globalThis.location?.reload();
    return true;
  }
  if (__DEV__) {
    DevSettings.reload();
    return true;
  }
  return false;
}

try {
  Appearance.setColorScheme?.(isDark ? "dark" : "light");
} catch {
  // not supported on this platform (web); the palette is still consistent
}

// (light L, dark L): pastels and whites drop to plum-dark, with pure white a
// little above cream so cards stay raised; dark ink rises; mid accents lift.
const CURVE: [number, number][] = [
  [0, 0.93], [0.3, 0.76], [0.42, 0.65], [0.62, 0.64], [0.75, 0.46],
  [0.85, 0.25], [0.93, 0.14], [0.97, 0.115], [1, 0.17],
];

function curve(l: number): number {
  for (let i = 1; i < CURVE.length; i++) {
    const [x0, y0] = CURVE[i - 1];
    const [x1, y1] = CURVE[i];
    if (l <= x1) return y0 + ((l - x0) / (x1 - x0)) * (y1 - y0);
  }
  return CURVE[CURVE.length - 1][1];
}

function parse(c: string): [number, number, number, string] | null {
  let m = /^#([0-9a-f]{3,8})$/i.exec(c.trim());
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = [...h].map((x) => x + x).join("");
    if (h.length !== 6 && h.length !== 8) return null;
    const alpha = h.length === 8 ? h.slice(6) : "";
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), alpha && `#${alpha}`];
  }
  m = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)$/i.exec(c.trim());
  if (m) return [+m[1], +m[2], +m[3], m[4] ?? ""];
  return null;
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return [f(0), f(8), f(4)].map((v) => Math.round(v * 255)) as [number, number, number];
}

/** The dark-mode equivalent of a light colour (always converts). */
export function toDark(color: string): string {
  const p = parse(color);
  if (!p) return color;
  const [r, g, b, alpha] = p;
  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  const d = max - min;
  const l = (max + min) / 2;
  let h = 0;
  let s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (d) {
    const [R, G, B] = [r / 255, g / 255, b / 255];
    h = max === R ? ((G - B) / d) % 6 : max === G ? (B - R) / d + 2 : (R - G) / d + 4;
    h = (h * 60 + 360) % 360;
  }
  const L = curve(l);
  if (d < 0.06) {
    h = 290; // near-neutrals (cream, white, grey) take SAKHI's plum
    s = 0.28;
  } else if (L < 0.35) s = Math.min(s, 0.45); // tinted surfaces: no neon
  else if (L > 0.7) s = Math.min(s, 0.6);
  const [R, G, B] = hslToRgb(h, s, L);
  if (alpha.startsWith("#")) return `#${[R, G, B].map((v) => v.toString(16).padStart(2, "0")).join("")}${alpha.slice(1)}`;
  if (alpha) return `rgba(${R}, ${G}, ${B}, ${alpha})`;
  return `#${[R, G, B].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

const memo = new Map<string, string>();

/** A colour for the current appearance (unchanged in light mode). */
export function themed(color: string): string {
  if (!isDark) return color;
  let out = memo.get(color);
  if (out === undefined) {
    out = toDark(color);
    memo.set(color, out);
  }
  return out;
}

/** `themed` over every string in a (nested) colour table. */
export function themedTable<T>(table: T): T {
  if (!isDark) return table;
  if (typeof table === "string") return themed(table) as T;
  if (table && typeof table === "object") {
    return Object.fromEntries(Object.entries(table).map(([k, v]) => [k, themedTable(v)])) as T;
  }
  return table;
}
