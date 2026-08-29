import { setRequestLocale, getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { requireUser } from "@/lib/auth";
import { AuthForm } from "@/components/auth-form";
import { AuthLayout } from "@/components/auth/auth-layout";

export default async function SignupPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const user = await requireUser();
  if (user) redirect({ href: "/dashboard", locale });
  return (
    <AuthLayout
      title={t("auth.signupTitle")}
      subtitle={t("auth.signupSubtitle")}
    >
      <AuthForm mode="signup" />
    </AuthLayout>
  );
}
