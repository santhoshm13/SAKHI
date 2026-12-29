import { describe, expect, it } from "vitest";
import { checkInLog, questions, needsAttention, readingOptions, movementOptions, toggleSymptom } from "@/lib/momCheckIn";
import { mergePregnancyLog } from "@/lib/pregnancyLogs";
import { DICTIONARIES, getTranslation } from "@/lib/translations";

describe("shared maternal check-in", () => {
  it.each(readingOptions)("preserves measured values when reporting %s", answer => {
    const report = checkInLog({ bp: answer, sugar: answer, movement: "usual", sleep: "0" }, ["none"], 32);
    const earlier = { log_date: report.log_date, blood_pressure_systolic: 141, blood_pressure_diastolic: 92,
      blood_sugar: 152, baby_movement: 6, symptoms: ["Nausea"] };
    expect(report.isEmergency).toBe(answer === "high");
    const { entry, logs } = mergePregnancyLog([earlier], JSON.parse(JSON.stringify(report)));
    expect(logs).toHaveLength(1);
    expect(entry).toMatchObject({ ...earlier, reported_bp: answer, reported_sugar: answer, sleep_hours: 0 });
    expect(mergePregnancyLog([], report).entry).toMatchObject({
      blood_pressure_systolic: null, blood_pressure_diastolic: null, blood_sugar: null, baby_movement: null,
    });
  });
  it.each(movementOptions)("keeps %s separate from counts", movement => {
    const report = checkInLog({ movement }, [], 32);
    expect(report.isEmergency).toBe(["less", "stopped", "never"].includes(movement));
    expect(mergePregnancyLog([], report).entry).toMatchObject({ reported_movement: movement, baby_movement: null });
  });
  it("handles stage, warning symptoms and conflicting choices", () => {
    expect(needsAttention({ movement: "never" }, [], 23)).toBe(false);
    expect(needsAttention({ movement: "never" }, [], 24)).toBe(true);
    expect(needsAttention({ movement: "less" }, [], 20)).toBe(true);
    for (const id of ["severeHeadache", "vision"]) {
      expect(needsAttention({}, toggleSymptom(["none"], id), 30)).toBe(true);
      expect(toggleSymptom([id], "none")).toEqual(["none"]);
    }
  });
  it("never copies yesterday’s weight or converts an object into a count", () => {
    const { entry } = mergePregnancyLog([{ weight: 62, log_date: "2026-01-01" }],
      { log_date: "2026-01-02", baby_movement: { morning: 3 }, blood_pressure_systolic: 118, blood_sugar: 88 });
    expect(entry).toMatchObject({ weight: null, baby_movement: null, sleep_hours: null, blood_pressure_systolic: null, blood_sugar: null });
  });
  it.each(Object.keys(DICTIONARIES))("uses the same option IDs in %s", lang => {
    const t = (key: string) => getTranslation(lang, key);
    const steps = questions(t, 32);
    expect(steps[0].choices.at(-1)?.label).toBe(t("maternal.never"));
    expect(steps[1].choices.map(o => o.id)).toEqual(readingOptions);
    expect(steps[1].choices[2].label).toBe(t("maternal.high"));
    expect(questions(t, 14)[0].choices.at(-1)?.label).toBe(t("maternal.early"));
    expect(Object.keys(DICTIONARIES[lang as keyof typeof DICTIONARIES].maternal)).toEqual(Object.keys(DICTIONARIES.en.maternal));
  });
});
