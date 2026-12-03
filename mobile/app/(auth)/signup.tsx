import { AuthShell } from "@/components/AuthShell";
import { AuthForm } from "@/components/auth/AuthForm";
import { useT } from "@/lib/i18n";

export default function SignupScreen() {
  const { t } = useT();
  return (
    <AuthShell title={t("auth.signUpTitle")} subtitle={t("auth.signUpSubtitle")}>
      <AuthForm mode="signup" />
    </AuthShell>
  );
}
