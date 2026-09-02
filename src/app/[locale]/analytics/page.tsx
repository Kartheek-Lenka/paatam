import { setRequestLocale, getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getSubjectProgress } from "@/lib/queries/dashboard";
import { prisma } from "@/lib/prisma";
import { ProgressBar } from "@/components/ui/progress-bar";
import { ProgressRing } from "@/components/ui/progress-ring";
import { EmptyState } from "@/components/ui/empty-state";
import { IconAnalytics, IconTimer, IconTarget, IconGauge, IconZap } from "@/components/icons";
import { cn } from "@/lib/utils";

export default async function AnalyticsPage({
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

  const [subjects, attempts, mocks] = await Promise.all([
    getSubjectProgress(user.id),
    prisma.questionAttempt.aggregate({
      where: { userId: user.id, isCorrect: { not: null } },
      _count: true,
      _sum: { timeMs: true },
    }),
    prisma.mockAttempt.findMany({
      where: { userId: user.id, submittedAt: { not: null } },
      include: { mockVersion: { select: { versionLabel: true, mock: { select: { title: true } } } } },
      orderBy: { submittedAt: "desc" },
      take: 10,
    }),
  ]);

  const totalAttempts = attempts._count ?? 0;
  const totalMs = attempts._sum.timeMs ?? 0;
  const avgTime = totalAttempts ? totalMs / totalAttempts / 1000 : 0;
  const avgAcc = subjects.length ? subjects.reduce((s, x) => s + x.accuracy, 0) / subjects.length : 0;
  const mockAcc = mocks.length ? mocks.reduce((s, m) => s + (m.accuracy ?? 0), 0) / mocks.length : 0;

  const metrics = [
    { label: t("dash.accuracy"), value: `${Math.round(avgAcc)}%`, icon: IconTarget, tint: "tint-mint", tc: "text-success-foreground" },
    { label: t("dash.mockTests"), value: `${Math.round(mockAcc)}%`, icon: IconGauge, tint: "tint-sky", tc: "text-info-foreground" },
    { label: t("mocks.timePerQuestion"), value: `${avgTime.toFixed(1)}s`, icon: IconTimer, tint: "tint-amber", tc: "text-warning-foreground" },
    { label: t("profile.totalSolved") ?? t("dash.questionsSolved"), value: totalAttempts.toLocaleString(), icon: IconZap, tint: "tint-indigo", tc: "text-brand-active" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground">{t("appPages.analytics")}</h1>
        <p className="mt-1 text-sm font-medium text-foreground-secondary">{t("appPages.analyticsBody")}</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <div key={m.label} className="surface flex items-center gap-3.5 p-4">
              <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px]", m.tint)}>
                <Icon className={cn("h-4.5 w-4.5", m.tc)} />
              </div>
              <div className="min-w-0">
                <div className="font-display text-xl font-extrabold tabular-nums text-foreground">{m.value}</div>
                <div className="truncate text-xs font-semibold text-foreground-muted">{m.label}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section>
          <div className="mb-3 flex items-baseline gap-3">
            <h2 className="font-display text-lg font-extrabold text-foreground">{t("dash.yourProgress")}</h2>
          </div>
          {subjects.length === 0 ? (
            <EmptyState title={t("appPages.noData")} body={t("appPages.noDataBody")} icon={<IconAnalytics className="h-5 w-5" />} />
          ) : (
            <div className="surface divide-y divide-border">
              {subjects.map((s) => (
                <div key={s.subject.id} className="px-5 py-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-semibold text-foreground">
                      {locale === "te" && s.subject.nameTe ? s.subject.nameTe : s.subject.name}
                    </span>
                    <span className="text-sm font-bold tabular-nums text-foreground">{Math.round(s.accuracy)}%</span>
                  </div>
                  <ProgressBar value={s.accuracy} tone={s.accuracy >= 70 ? "success" : s.accuracy >= 40 ? "warning" : "error"} max={100} className="mt-2" />
                  <p className="mt-1.5 text-xs font-medium text-foreground-muted">
                    {s.correct} / {s.total} {t("dash.questions")}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section>
          <div className="mb-3 flex items-baseline gap-3">
            <h2 className="font-display text-lg font-extrabold text-foreground">{t("dash.mockTests")}</h2>
            <Link href="/mocks" className="ml-auto text-sm font-bold text-brand hover:underline">{t("dash.viewAll")}</Link>
          </div>
          {mocks.length === 0 ? (
            <EmptyState title={t("dash.noAttempts")} body={t("appPages.noDataBody")} icon={<IconGauge className="h-5 w-5" />} />
          ) : (
            <div className="surface divide-y divide-border">
              {mocks.map((m) => (
                <div key={m.id} className="flex items-center gap-4 px-5 py-4">
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-foreground">{m.mockVersion?.mock.title ?? "Mock"}</div>
                    <div className="text-xs font-medium text-foreground-muted">
                      {m.submittedAt?.toLocaleDateString(locale === "te" ? "te-IN" : "en-IN")} · score {Math.round(m.score ?? 0)}/{m.maxScore}
                    </div>
                  </div>
                  <ProgressRing value={m.accuracy ?? 0} size={54} stroke={6} tone={m.accuracy != null && m.accuracy >= 70 ? "success" : "primary"} sublabel="" />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}