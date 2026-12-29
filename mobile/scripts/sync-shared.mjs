// Copies the web app's pure-TypeScript logic into mobile/lib/shared so both
// apps compute cycles, fertility, tips, tablets, risk scores etc. identically.
// Edit the originals in frontend/lib, then run: npm run sync-shared
import { existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, "..", "..", "frontend", "lib");
const dest = join(here, "..", "lib", "shared");

const FILES = [
  "anaemia", "babyGrowth", "cyclePhase", "fertility", "herGoal", "herInsights", "hygiene", "literacy",
  "labs", "languages", "meals", "milestones", "mood", "painLog", "phaseTips", "postpartum",
  "pregnancyLogs", "momCheckIn", "useMomCheckIn", "saveQueue", "pregnancyWeeks", "readings", "reliefTips", "tablets", "triage", "weight", "wellness",
  "ml/cycleForecast", "ml/scoring", "chat/offline/knowledge", "chat/offline/postnatal",
  "chat/offline/extract", "chat/safety", "chat/tone", "chat/clientTranslateCache",
];
const ASSETS = ["ml/risk_models.json"];

const header = (f) => `// GENERATED from frontend/lib/${f} by scripts/sync-shared.mjs. Do not edit here.\n`;
const IMPORT_RE = /from (['"])@\/lib\/([A-Za-z/]+)\1/g;

// Keep the line endings the existing copy already has (Windows checkouts are CRLF),
// so a sync with no real change leaves git status clean.
const write = (out, text) => {
  mkdirSync(dirname(out), { recursive: true });
  const crlf = existsSync(out) && readFileSync(out, "utf8").includes("\r\n");
  const lf = text.replace(/\r\n/g, "\n");
  writeFileSync(out, crlf ? lf.replace(/\n/g, "\r\n") : lf);
};

mkdirSync(dest, { recursive: true });

for (const name of FILES) {
  const file = `${name}.ts`;
  let code = readFileSync(join(src, file), "utf8");
  // "@/lib/a/b" -> path relative to this file inside lib/shared
  const depth = name.split("/").length - 1;
  const up = depth === 0 ? "./" : "../".repeat(depth);
  code = code.replace(IMPORT_RE, (_m, q, p) => `from ${q}${up}${p}${q}`);
  write(join(dest, file), header(file) + code);
}

for (const a of ASSETS) {
  write(join(dest, a), readFileSync(join(src, a), "utf8"));
}

// Translations (9 languages) used for labels and copy
const tSrc = join(src, "translations");
const tDest = join(dest, "translations");
const walk = (d) => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));
for (const f of walk(tSrc)) {
  write(join(tDest, relative(tSrc, f)), readFileSync(f, "utf8"));
}
console.log(`Synced ${FILES.length} logic files, ${ASSETS.length} assets and translations into lib/shared`);
