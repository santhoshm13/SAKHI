// GENERATED from frontend/lib/pregnancyLogs.ts by scripts/sync-shared.mjs. Do not edit here.
import { todayIso } from "./pregnancyWeeks";
import { movementOptions, readingOptions } from "./momCheckIn";
/**
 * Merge a pregnancy vitals entry into the day's existing log without wiping
 * fields that were logged earlier (shared by the check-in form and the chat).
 */
export function mergePregnancyLog(existingLogs: any[], data: any) {
  const logs = Array.isArray(existingLogs) ? existingLogs.slice() : [];
  const dateToSave = String(data.log_date || todayIso()).split('T')[0];
  const index = logs.findIndex((l: any) => String(l?.log_date || '').split('T')[0] === dateToSave);
  const today = index >= 0 ? logs[index] : {};
  const num = (v: any, fallback: any) => ((typeof v === 'number' || (typeof v === 'string' && v.trim() !== '')) && Number.isFinite(Number(v)) ? Number(v) : fallback);

  const incoming: string[] = Array.isArray(data.symptoms) ? data.symptoms : data.symptoms ? [data.symptoms] : [];
  const merged = Array.from(new Set([
    ...(today.symptoms || []).filter((s: string) => s && s !== 'None'),
    ...incoming.filter((s: string) => s && s !== 'None'),
  ]));

  // Old check-in clients sent a made-up morning/afternoon/night object
  // together with placeholder BP and sugar values. Never import those as vitals.
  const legacyForm = data.baby_movement != null && typeof data.baby_movement === "object";
  const measured = legacyForm ? {} : data;
  const entry = {
    ...today,
    ...(readingOptions.includes(data.reported_bp) && { reported_bp: data.reported_bp }),
    ...(readingOptions.includes(data.reported_sugar) && { reported_sugar: data.reported_sugar }),
    ...(movementOptions.includes(data.reported_movement) && { reported_movement: data.reported_movement }),
    log_date: dateToSave,
    weight: num(measured.weight, today.weight ?? null),
    blood_pressure_systolic: num(measured.blood_pressure_systolic, today.blood_pressure_systolic ?? null),
    blood_pressure_diastolic: num(measured.blood_pressure_diastolic, today.blood_pressure_diastolic ?? null),
    blood_sugar: num(measured.blood_sugar, today.blood_sugar ?? null),
    baby_movement: num(measured.baby_movement, today.baby_movement ?? null),
    mood: data.mood || today.mood || null,
    sleep_hours: num(data.sleep_hours, today.sleep_hours ?? null),
    symptoms: merged.length > 0 ? merged : ['None'],
  };

  if (index >= 0) logs[index] = entry;
  else logs.push(entry);
  logs.sort((a: any, b: any) => new Date(a.log_date).getTime() - new Date(b.log_date).getTime());
  return { entry, logs };
}
