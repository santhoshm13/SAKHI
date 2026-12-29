import { Sparkle } from "phosphor-react-native";
import { View } from "react-native";
import { AppText } from "@/components/AppText";
import { PressableScale } from "@/components/ui";
import { Panel, PanelTitle, ink } from "@/components/web/Panel";
import { useT } from "@/lib/i18n";
import { useMomCheckIn, type CheckInProps } from "@/lib/shared/useMomCheckIn";
import { palette } from "@/theme";
import { themed } from "@/theme/scheme";

export default function MomCheckIn(props: CheckInProps) {
  const { t } = useT();
  const q = useMomCheckIn(t, props);
  return (
    <Panel>
      <PanelTitle title={t("pregnancy.howAreYouToday")} icon={Sparkle} iconColor={palette.lavender500} />
      <View style={{ gap: 12, marginTop: 12 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <AppText>{q.step + 1} / {q.total}</AppText>
          {q.step > 0 && !q.saving && <PressableScale accessibilityRole="button" onPress={q.back}><AppText>{t("common.back")}</AppText></PressableScale>}
        </View>
        {q.urgent && <AppText accessibilityRole="alert" style={{ color: themed("#b91c1c"), fontWeight: "600" }}>{t("maternal.urgent")}</AppText>}
        {q.highSugar && <AppText>{t("maternal.review")}</AppText>}
        <AppText accessibilityLiveRegion="polite" style={{ fontWeight: "600" }}>{q.title}</AppText>
        <View key={q.step} style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {q.options.map(({ id, label }) => (
            <PressableScale key={id} accessibilityRole="button" accessibilityState={{ selected: q.selected(id) }}
              onPress={() => q.choose(id)} style={{ minHeight: 44, paddingHorizontal: 14, justifyContent: "center", borderRadius: 20,
                borderWidth: 1, borderColor: ink[10], backgroundColor: q.selected(id) ? palette.plum900 : themed("#fff") }}>
              <AppText style={{ color: q.selected(id) ? themed("#fff") : palette.plum900 }}>{label}</AppText>
            </PressableScale>
          ))}
        </View>
        {q.failed && <AppText accessibilityRole="alert">{t("maternal.failed")}</AppText>}
        {q.final && <PressableScale accessibilityRole="button" disabled={!q.ready} onPress={q.submit}
          style={{ backgroundColor: palette.plum900, opacity: q.ready ? 1 : 0.5, padding: 14, borderRadius: 20 }}>
          <AppText style={{ textAlign: "center", color: themed("#fff") }}>{t(q.saving ? "common.saving" : "pregnancy.completeCheckIn")}</AppText>
        </PressableScale>}
      </View>
    </Panel>
  );
}
