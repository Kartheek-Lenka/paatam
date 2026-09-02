import { setRequestLocale, getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getDashboardData } from "@/lib/queries/dashboard";
import { logoutAction } from "@/lib/actions/auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import {
  IconUser,
  IconMail,
  IconCalendarDays,
  IconZap,
  IconTimer,
  IconFlame,
  IconTarget,
} from "@/components/icons";
import { cn } from "@/lib/utils";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

export default async function ProfilePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const user = await requireUser();
  if (!user) redirect(`/${locale}/auth/login`);

  const data = await getDashboardData(user.id);

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground">
        {t("profile.title")}
      </h1>

      {/* Identity */}
      <section className="bg-gradient-to-br from-brand-soft/60 via-surface to-surface relative overflow-hidden p-6">
        <div className="glow-indigo absolute -right-12 -top-12 h-48 w-48" />
        <div className="relative flex flex-wrap items-center gap-5">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-brand text-white shadow-md r shadow-brand/30">
            {initials(user.name ?? "") || <IconUser className="h-9 w-9" />}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-2xl font-extrabold text-foreground">{user.name}</h2>
              <Badge tone={user.role === "ADMIN" ? "brand" : "tint-indigo"}>{user.role}</Badge>
            </div>
            <p className="mt-0.5 text-sm font-medium text-foreground-secondary">{user.email}</p>
          </div>
        </div>

        <div className="relative mt-6 grid grid-cols-2 gap-3 border-t border-border pt-6 sm:grid-cols-4">
          {[
            { label: t("dash.questionsSolved"), value: data.totalAttempts.toLocaleString(), icon: IconZap, tint: "tint-indigo", tc: "text-brand-active" },
            { label: t("dash.mockTests"), value: String(data.mockCount), icon: IconTimer, tint: "tint-sky", tc: "text-info-foreground" },
            { label: t("dash.accuracy"), value: `${Math.round(data.avgAccuracy)}%`, icon: IconTarget, tint: "tint-mint", tc: "text-success-foreground" },
            { label: t("dash.streak"), value: `${data.streak}`, icon: IconFlame, tint: "tint-amber", tc: "text-warning-foreground" },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="flex items-center gap-2.5">
                <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px]", s.tint)}>
                  <Icon className={cn("h-4 w-4", s.tc)} />
                </div>
                <div className="min-w-0">
                  <div className="font-display text-lg font-extrabold tabular-nums text-foreground">{s.value}</div>
                  <div className="truncate text-[0.7rem] font-semibold text-foreground-muted">{s.label}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Details */}
      <section className="surface divide-y divide-border">
        <div className="flex items-center gap-3 px-5 py-4">
          <IconMail className="h-4 w-4 text-foreground-muted" />
          <span className="w-32 text-xs font-semibold uppercase tracking-wider text-foreground-muted">
            {t("auth.email")}
          </span>
          <span className="text-sm font-medium text-foreground">{user.email}</span>
        </div>
        <div className="flex items-center gap-3 px-5 py-4">
          <IconCalendarDays className="h-4 w-4 text-foreground-muted" />
          <span className="w-32 text-xs font-semibold uppercase tracking-wider text-foreground-muted">
            {t("profile.memberSince")}
          </span>
          <span className="text-sm font-medium text-foreground">
            {user.createdAt.toLocaleDateString(locale === "te" ? "te-IN" : "en-IN")}
          </span>
        </div>
      </section>

      {/* Appearance */}
      <section className="surface flex items-center justify-between gap-4 p-5">
        <div>
          <h3 className="font-display text-base font-bold text-foreground">{t("profile.theme")}</h3>
          <p className="mt-1 text-sm font-medium text-foreground-secondary">{t("profile.themeHint")}</p>
        </div>
        <ThemeToggle />
      </section>

      {/* Danger zone */}
      <section className="rounded-[var(--radius-card)] border border-error/30 bg-error/5 p-6">
        <h3 className="font-display text-base font-bold text-foreground">{t("profile.danger")}</h3>
        <p className="mt-1 text-sm font-medium text-foreground-secondary">{t("profile.dangerHint")}</p>
        <form
          className="mt-4"
          action={async () => {
            "use server";
            await logoutAction();
            redirect(`/${locale}`);
          }}
        >
          <Button type="submit" variant="danger">
            {t("profile.signOut")}
          </Button>
        </form>
      </section>
    </div>
  );
}