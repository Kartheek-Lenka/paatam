import { setRequestLocale, getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { logoutAction } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import { LanguageToggle } from "@/components/shell/language-toggle";
import { IconGlobe, IconMoon, IconShield, IconUser, IconArrowRight } from "@/components/icons";

export default async function SettingsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const user = await requireUser();
  if (!user) {
    redirect({ href: "/auth/login", locale });
    return null;
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground">{t("appPages.settings")}</h1>
        <p className="mt-1 text-sm font-medium text-foreground-secondary">{t("appPages.settingsBody")}</p>
      </div>

      <section className="surface overflow-hidden">
        <div className="border-b border-border px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-[11px] tint-indigo">
              <IconUser className="h-5 w-5 text-brand-active" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-foreground">{t("profile.title")}</h3>
              <p className="text-sm font-medium text-foreground-secondary">{user.email}</p>
            </div>
            <Link href="/profile" className="ml-auto text-sm font-bold text-brand hover:underline">
              {t("common.view")} <IconArrowRight className="inline h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <section className="surface divide-y divide-border">
        <div className="flex items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-[11px] tint-sky">
              <IconGlobe className="h-5 w-5 text-info-foreground" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-foreground">{t("profile.theme")}</h3>
              <p className="text-sm font-medium text-foreground-secondary">{t("profile.themeHint")}</p>
            </div>
          </div>
          <LanguageToggle iconOnly={false} />
        </div>

        <div className="flex items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-[11px] tint-amber">
              <IconMoon className="h-5 w-5 text-warning-foreground" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-foreground">{t("profile.theme")}</h3>
              <p className="text-sm font-medium text-foreground-secondary">{t("profile.themeHint")}</p>
            </div>
          </div>
          <ThemeToggle />
        </div>
      </section>

      <section className="rounded-[var(--radius-card)] border border-error/30 bg-error/5 p-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] tint-rose">
            <IconShield className="h-5 w-5 text-error-foreground" />
          </div>
          <div className="flex-1">
            <h3 className="font-display text-base font-bold text-foreground">{t("profile.danger")}</h3>
            <p className="mt-1 text-sm font-medium text-foreground-secondary">{t("profile.dangerHint")}</p>
          </div>
        </div>
        <form
          className="mt-4"
          action={async () => {
            "use server";
            await logoutAction();
            redirect({ href: "/", locale });
          }}
        >
          <Button type="submit" variant="danger">{t("profile.signOut")}</Button>
        </form>
      </section>
    </div>
  );
}