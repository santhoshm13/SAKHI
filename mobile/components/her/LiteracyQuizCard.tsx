/** Port of frontend/components/her/LiteracyQuizCard.tsx: five period myths, before use and again after 30 days. */
import { CheckCircle, Lightbulb, XCircle } from "phosphor-react-native";
import { useState } from "react";
import { View } from "react-native";

import { AppText } from "@/components/AppText";
import { atom, PillButton, ToggleChip } from "@/components/web/Atoms";
import { Panel, PanelTitle } from "@/components/web/Panel";
import { successHaptic } from "@/lib/haptics";
import { useT } from "@/lib/i18n";
import { ANSWERS, EMPTY_LITERACY, QUESTIONS, quizStep, recordAttempt, scoreOf, type LiteracyDoc } from "@/lib/shared/literacy";
import { TW } from "@/lib/tw";
import { useUserDoc } from "@/lib/useUserDoc";
import { palette } from "@/theme";

export default function LiteracyQuizCard() {
  const { t } = useT();
  const { doc, save, loaded } = useUserDoc<LiteracyDoc>("literacy", EMPTY_LITERACY);
  const [answers, setAnswers] = useState<(boolean | null)[]>(() => Array(QUESTIONS).fill(null));
  const [result, setResult] = useState<number | null>(null);
  const [nudge, setNudge] = useState(false);

  const step = quizStep(doc);
  // Wait for her saved scores, so the first quiz never flashes up before them
  const asking = loaded && result === null && (step.step === "baseline" || step.step === "followup");
  const total = QUESTIONS;

  const submit = () => {
    if (answers.some((a) => a === null)) {
      setNudge(true);
      return;
    }
    const score = scoreOf(answers);
    setResult(score);
    successHaptic();
    void save((prev) => recordAttempt(prev, score));
  };

  return (
    <Panel>
      <PanelTitle icon={Lightbulb} iconColor={palette.plum900} title={t("quiz.title")} />

      {asking ? (
        <View style={{ gap: 14 }}>
          <AppText style={atom.soft}>{step.step === "followup" ? t("quiz.introFollowup") : t("quiz.intro")}</AppText>
          {ANSWERS.map((_, i) => (
            <View key={i} style={{ gap: 8 }}>
              <AppText style={atom.strong}>{i + 1}. {t(`quiz.q${i + 1}`)}</AppText>
              <View style={atom.wrap}>
                {[true, false].map((v) => (
                  <ToggleChip
                    key={String(v)}
                    label={v ? t("quiz.true") : t("quiz.false")}
                    on={answers[i] === v}
                    onPress={() => {
                      setNudge(false);
                      setAnswers((a) => a.map((x, j) => (j === i ? v : x)));
                    }}
                  />
                ))}
              </View>
            </View>
          ))}
          <PillButton label={t("quiz.submit")} onPress={submit} />
          {nudge ? <AppText accessibilityRole="alert" style={[atom.small, { color: TW.rose[700] }]}>{t("quiz.answerAll")}</AppText> : null}
        </View>
      ) : null}

      {result !== null ? (
        <View style={{ gap: 10 }} accessibilityLiveRegion="polite">
          <AppText style={[atom.strong, { fontSize: 16 }]}>{t("quiz.score", { score: result, total })}</AppText>
          {ANSWERS.map((a, i) => {
            const right = answers[i] === a;
            const Mark = right ? CheckCircle : XCircle;
            return (
              <View key={i} style={{ flexDirection: "row", gap: 8 }} accessible accessibilityLabel={`${right ? t("quiz.correct") : t("quiz.notQuite")}. ${t(`quiz.q${i + 1}`)} ${a ? t("quiz.true") : t("quiz.false")}. ${t(`quiz.f${i + 1}`)}`}>
                <Mark weight="fill" size={16} color={right ? TW.emerald[600] : TW.rose[600]} />
                <AppText style={[atom.small, { flex: 1 }]}>
                  <AppText style={[atom.small, { fontWeight: "600", color: palette.plum900 }]}>{t(`quiz.q${i + 1}`)}</AppText> {a ? t("quiz.true") : t("quiz.false")}. {t(`quiz.f${i + 1}`)}
                </AppText>
              </View>
            );
          })}
        </View>
      ) : null}

      {/* Saves are optimistic, so after submitting, step already shows the saved attempt */}
      {step.step === "wait" ? (
        <AppText style={[atom.soft, { marginTop: 10 }]}>
          {result === null ? `${t("quiz.score", { score: step.baseline.score, total })} ` : ""}
          {t("quiz.waitDays", { days: step.daysLeft })}
        </AppText>
      ) : null}
      {step.step === "done" ? (
        <AppText style={[atom.strong, { marginTop: 10 }]}>{t("quiz.done", { before: step.baseline.score, after: step.followup.score, total })}</AppText>
      ) : null}

      <AppText style={[atom.faint, { marginTop: 12 }]}>{t("quiz.private")}</AppText>
    </Panel>
  );
}
