import { Image } from "expo-image";
import { Globe } from "phosphor-react-native";
import { StyleSheet, View } from "react-native";

import { AppText } from "@/components/AppText";
import { useT } from "@/lib/i18n";
import { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES } from "@/lib/languages";
import { palette, radii, spacing } from "@/theme";
import { themed } from "@/theme/scheme";

/** Logo, wordmark and the current app language, on the plum auth stage. */
export function BrandHeader() {
  const { language } = useT();
  const lang = SUPPORTED_LANGUAGES.find((l) => l.code === language) ?? DEFAULT_LANGUAGE;

  return (
    <View style={styles.container}>
      <View style={styles.brand}>
        <View style={styles.logoBubble}>
          <Image
            source={require("@/assets/images/sakhi-icon.png")}
            contentFit="contain"
            style={styles.logo}
            accessible={false}
          />
        </View>
        <AppText variant="section" tone="stage" accessibilityRole="header">
          Sakhi
        </AppText>
      </View>
      <View style={styles.langPill} accessibilityLabel={`Language: ${lang.name}`}>
        <Globe size={13} color={palette.cream} />
        <AppText variant="caption" tone="stage" style={styles.langText}>
          {lang.nativeName}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  brand: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  logoBubble: {
    width: 40,
    height: 40,
    borderRadius: 20,
    padding: 4,
    backgroundColor: palette.cream,
  },
  logo: {
    width: "100%",
    height: "100%",
  },
  langPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: themed("rgba(251, 246, 243, 0.22)"),
  },
  langText: {
    fontSize: 12,
  },
});
