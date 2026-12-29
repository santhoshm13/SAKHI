// GENERATED from frontend/lib/momCheckIn.ts by scripts/sync-shared.mjs. Do not edit here.
import { todayIso } from "./pregnancyWeeks";

export const movementOptions = ["active", "usual", "flutter", "less", "stopped", "never"];
export const readingOptions = ["normal", "raised", "high", "unmeasured"];
export const symptomLabels: Record<string, string> = {
  nausea: "Nausea", swelling: "Swelling", backPain: "Back pain", heartburn: "Heartburn",
  severeHeadache: "Severe Headache", vision: "Vision Changes", none: "None",
};
export type Answers = Partial<Record<"movement" | "bp" | "sugar" | "mood" | "sleep", string>>;

export function questions(t: (key: string) => string, weeks: number) {
  const labels = (ids: string[]) => ids.map(id => ({ id, label: t("maternal." + id) }));
  return [
    { id: "movement", title: t("maternal.movement"), choices: labels(movementOptions).map(o =>
      o.id === "never" && weeks > 0 && weeks < 24 ? { ...o, label: t("maternal.early") } : o) },
    { id: "bp", title: t("pregnancy.bloodPressure"), choices: labels(readingOptions) },
    { id: "sugar", title: t("maternal.sugar"), choices: labels(readingOptions) },
    { id: "mood", title: t("checkin.moodQ"), choices: ["Happy", "Calm", "Fatigue", "Anxious", "Nausea"].map(id =>
      ({ id, label: t("vocab." + id.toLowerCase()) })) },
    { id: "sleep", title: t("checkin.sleepQ"), choices: Array.from({ length: 25 }, (_, i) =>
      ({ id: String(i), label: String(i) })) },
  ] as const;
}

export function needsAttention(a: Answers, symptoms: string[], weeks: number) {
  return a.bp === "high" || a.movement === "less" || a.movement === "stopped" ||
    (a.movement === "never" && !(weeks > 0 && weeks < 24)) ||
    symptoms.includes("severeHeadache") || symptoms.includes("vision");
}

export function toggleSymptom(list: string[], id: string) {
  if (id === "none") return ["none"];
  return list.includes(id) ? list.filter(x => x !== id) : [...list.filter(x => x !== "none"), id];
}

// A category is never a measurement. Only numeric entries from the vitals form or chat
// should update the fields used by charts and prediction models.
export function checkInLog(a: Answers, symptoms: string[], weeks: number) {
  return {
    log_date: todayIso(), reported_bp: a.bp, reported_sugar: a.sugar, reported_movement: a.movement,
    mood: a.mood, sleep_hours: a.sleep === undefined ? undefined : Number(a.sleep),
    symptoms: symptoms.map(id => symptomLabels[id]), isEmergency: needsAttention(a, symptoms, weeks),
  };
}

export function todayReport(logs: any[], t: (key: string) => string) {
  const day = todayIso();
  const log = logs.find(l => l.log_date?.slice(0, 10) === day);
  if (!log?.reported_movement) return "";
  const fields = [
    ["maternal.movement", log.reported_movement],
    ["pregnancy.bloodPressure", log.reported_bp],
    ["maternal.sugar", log.reported_sugar],
  ];
  return fields.filter(([, value]) => value).map(([key, value]) =>
    t(key) + " · " + t("maternal." + value)).join("  /  ");
}
