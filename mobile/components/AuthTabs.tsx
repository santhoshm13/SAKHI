import { Pressable, StyleSheet, View } from "react-native";

import { AppText } from "@/components/AppText";
import { useT } from "@/lib/i18n";
import { palette, radii } from "@/theme";
import type { AuthMode } from "@/types/auth-ui";
import { themed } from "@/theme/scheme";

export interface AuthTabsProps {
  value: AuthMode;
  onChange: (value: AuthMode) => void;
}

export function AuthTabs({ value, onChange }: AuthTabsProps) {
  const { t } = useT();
  const items: { value: AuthMode; label: string }[] = [
    { value: "signin", label: t("auth.signIn") },
    { value: "signup", label: t("auth.createAccount") },
  ];

  return (
    <View
      accessibilityRole="tablist"
      style={styles.container}
    >
      {items.map((item) => {
        const selected = item.value === value;
        return (
          <Pressable
            key={item.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(item.value)}
            style={[
              styles.tab,
              selected ? styles.tabSelected : styles.tabUnselected,
            ]}
          >
            <AppText
              variant="label"
              style={[
                styles.tabText,
                { color: selected ? palette.plum900 : themed("rgba(42, 21, 47, 0.65)") },
              ]}
            >
              {item.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: radii.pill,
    padding: 4,
    flexDirection: "row",
    backgroundColor: themed("rgba(246, 236, 233, 0.85)"),
    borderWidth: 1,
    borderColor: themed("rgba(42, 21, 47, 0.08)"),
  },
  tab: {
    flex: 1,
    minHeight: 44,
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  tabSelected: {
    backgroundColor: themed("#FFFFFF"),
    shadowColor: "rgba(42, 21, 47, 0.14)",
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 2,
  },
  tabUnselected: {
    backgroundColor: "transparent",
  },
  tabText: {
    fontWeight: "600",
    fontSize: 14,
  },
});
