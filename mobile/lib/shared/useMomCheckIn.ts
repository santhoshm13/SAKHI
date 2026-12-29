// GENERATED from frontend/lib/useMomCheckIn.ts by scripts/sync-shared.mjs. Do not edit here.
import { useState } from "react";
import { type Answers, checkInLog, needsAttention, questions, symptomLabels, toggleSymptom } from "./momCheckIn";

export interface CheckInProps {
  weeks: number;
  onComplete: (data: ReturnType<typeof checkInLog>) => Promise<boolean>;
}

export function useMomCheckIn(t: (key: string) => string, { weeks, onComplete }: CheckInProps) {
  const [answers, setAnswers] = useState<Answers>({});
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const steps = questions(t, weeks);
  const current = steps[step];
  const options = current ? current.choices : Object.keys(symptomLabels).map(id => ({
    id, label: t((id === "severeHeadache" || id === "vision" ? "maternal." : "vocab.") + id),
  }));
  function choose(id: string) {
    if (saving) return;
    if (!current) return setSymptoms(list => toggleSymptom(list, id));
    setAnswers({ ...answers, [current.id]: id });
    setStep(step + 1);
  }
  async function submit() {
    if (saving || current || !symptoms.length) return;
    setSaving(true);
    try {
      if (await onComplete(checkInLog(answers, symptoms, weeks))) return;
    } catch { /* keep the answers for retry */ }
    setSaving(false);
    setFailed(true);
  }
  return {
    step, total: steps.length + 1, title: current?.title ?? t("pregnancy.anySymptomsToday"),
    options, choose, final: !current, selected: (id: string) => current ? answers[current.id] === id : symptoms.includes(id),
    urgent: needsAttention(answers, symptoms, weeks), highSugar: answers.sugar === "high",
    back: () => setStep(Math.max(0, step - 1)), saving, failed, submit, ready: !!symptoms.length && !saving,
  };
}
