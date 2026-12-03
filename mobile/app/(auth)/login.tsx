import { AuthShell } from "@/components/AuthShell";
import { AuthForm } from "@/components/auth/AuthForm";
import { useT } from "@/lib/i18n";

export default function LoginScreen() {
  const { t } = useT();
  return (
    <AuthShell title={t("auth.signInTitle")} subtitle={t("auth.signInSubtitle")}>
      <AuthForm mode="signin" />
    </AuthShell>
  );
}
