import { Lock } from "phosphor-react-native";
import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppText } from "@/components/AppText";
import { BrandHeader } from "@/components/BrandHeader";
import { useT } from "@/lib/i18n";
import { radii, spacing, useAppTheme } from "@/theme";
import { themed } from "@/theme/scheme";

export interface AuthShellProps {
  /** Greeting shown large on the plum stage */
  title: string;
  subtitle?: string;
  children: ReactNode;
}

/**
 * Plum stage with the brand and a serif greeting, and the form in a raised
 * card that overlaps it. The stage blooms echo the web AuthScreen.
 */
export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  const theme = useAppTheme();
  const { t } = useT();

  return (
    <SafeAreaView edges={["top"]} style={[styles.flex, { backgroundColor: theme.stage }]}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.flex}>
        <ScrollView
          style={[styles.flex, { backgroundColor: theme.background }]}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <View style={[styles.stage, { backgroundColor: theme.stage }]}>
            <View pointerEvents="none" style={[styles.bloom, styles.bloomTop]} />
            <View pointerEvents="none" style={[styles.bloom, styles.bloomBottom]} />
            <View style={styles.stageInner}>
              <BrandHeader />
              <View style={styles.greeting}>
                <AppText variant="serif" tone="stage" style={styles.title} accessibilityRole="header">
                  {title}
                </AppText>
                {subtitle ? (
                  <AppText variant="body" tone="stageSoft">
                    {subtitle}
                  </AppText>
                ) : null}
              </View>
            </View>
          </View>

          <View style={styles.column}>
            <View
              style={[
                styles.card,
                { backgroundColor: theme.surfaceRaised, borderColor: theme.border, shadowColor: theme.shadow },
              ]}
            >
              {children}
            </View>

            <View style={styles.privacy}>
              <Lock size={15} color={theme.textFaint} weight="duotone" />
              <AppText variant="caption" tone="faint" style={styles.privacyText}>
                {t("auth.privacy")}
              </AppText>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const CARD_OVERLAP = 36;

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: {
    flexGrow: 1,
    paddingBottom: spacing.xxxl,
  },
  stage: {
    overflow: "hidden",
    paddingBottom: CARD_OVERLAP + spacing.xl,
  },
  stageInner: {
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.sm,
    gap: spacing.xxl,
    maxWidth: 480,
    width: "100%",
    alignSelf: "center",
  },
  bloom: {
    position: "absolute",
    borderRadius: 200,
  },
  bloomTop: {
    width: 280,
    height: 280,
    top: -130,
    right: -90,
    backgroundColor: themed("rgba(169, 130, 214, 0.20)"),
  },
  bloomBottom: {
    width: 300,
    height: 300,
    bottom: -170,
    left: -120,
    backgroundColor: themed("rgba(226, 117, 141, 0.16)"),
  },
  greeting: {
    gap: spacing.xs,
  },
  title: {
    fontSize: 34,
    lineHeight: 40,
  },
  column: {
    marginTop: -CARD_OVERLAP,
    paddingHorizontal: spacing.md,
    gap: spacing.md,
    maxWidth: 480,
    width: "100%",
    alignSelf: "center",
  },
  card: {
    borderRadius: radii.card,
    borderWidth: 1,
    padding: spacing.lg,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 1,
    shadowRadius: 24,
    elevation: 3,
  },
  privacy: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  privacyText: {
    flexShrink: 1,
    textAlign: "center",
  },
});
