import { setRequestLocale, getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ProgressBar } from "@/components/ui/progress-bar";
import { IconCalendarDays, IconBookOpen, IconZap, IconRefresh, IconGauge } from "@/components/icons";
import { cn } from "@/lib/utils";

const taskStyle: Record<string, { icon: React.ComponentType<{ className?: string }>; tint: string; tc: string }> = {
  LEARN: { icon: IconBookOpen, tint: "tint-sky", tc: "text-info-foreground" },
  PRACTICE: { icon: IconZap, tint: "tint-indigo", tc: "text-brand-active" },
  REVISION: { icon: IconRefresh, tint: "tint-mint", tc: "text-success-foreground" },
  MOCK: { icon: IconGauge, tint: "tint-amber", tc: "text-warning-foreground" },
};

export default async function StudyPlanPage({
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

  const plans = await prisma.studyPlan.findMany({
    where: { userId: user.id },
    include: {
      exam: { select: { slug: true, name: true, nameTe: true } },
      items: { orderBy: { day: "asc" } },
    },
    orderBy: { createdAt: "desc" },
    take: 1,
  });
  const plan = plans[0];

  const doneCount = plan?.items.filter((i) => i.done).length ?? 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground">{t("appPages.studyPlan")}</h1>
        <p className="mt-1 text-sm font-medium text-foreground-secondary">{t("appPages.studyPlanBody")}</p>
      </div>

      {!plan ? (
        <EmptyState
          title={t("appPages.planEmpty")}
          body={t("appPages.planEmptyBody")}
          icon={<IconCalendarDays className="h-5 w-5" />}
          action={
            <Link href="/exams"><span className="font-bold text-brand">→ {t("dash.createPlan")}</span></Link>
          }
        />
      ) : (
        <>
          <div className="surface relative overflow-hidden p-6">
            <div className="glow-indigo absolute -right-12 -top-12 h-44 w-44" />
            <div className="relative flex flex-wrap items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-brand text-white">
                <IconCalendarDays className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-display text-lg font-extrabold text-foreground">
                  {locale === "te" && plan.exam.nameTe ? plan.exam.nameTe : plan.exam.name}
                </div>
                <p className="text-sm font-medium text-foreground-secondary">
                  {plan.currentLevel ?? "—"} {plan.hoursPerDay ? `· ${plan.hoursPerDay} h/day` : ""}
                  {plan.targetDate ? ` · ${t("appPages.dueToday")}: ${plan.targetDate.toLocaleDateString(locale === "te" ? "te-IN" : "en-IN")}` : ""}
                </p>
              </div>
              <div className="text-right">
                <div className="font-display text-2xl font-extrabold tabular-nums text-foreground">
                  {doneCount}<span className="text-foreground-muted">/{plan.items.length}</span>
                </div>
                <div className="text-xs font-semibold text-foreground-muted">{t("appPages.completed")}</div>
              </div>
            </div>
          </div>

          <section>
            <div className="mb-4 flex items-baseline gap-3">
              <h2 className="font-display text-lg font-extrabold text-foreground">{t("appPages.day")}-by-{t("appPages.day").toLowerCase()}</h2>
              <span className="text-xs font-semibold text-foreground-muted">{plan.items.length} {t("appPages.all")}</span>
            </div>

            {plan.items.length === 0 ? (
              <EmptyState title={t("appPages.noData")} body={t("appPages.noDataBody")} />
            ) : (
              <div className="space-y-3">
                {plan.items.map((item) => {
                  const style = taskStyle[item.taskType] ?? taskStyle.LEARN;
                  const Icon = style.icon;
                  return (
                    <div key={item.id} className="surface flex items-center gap-4 p-4">
                      <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px]", style.tint)}>
                        <Icon className={cn("h-4.5 w-4.5", style.tc)} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className={cn("font-semibold text-foreground", item.done && "text-foreground-muted line-through")}>
                          {item.title}
                        </span>
                        <div className="text-xs font-medium text-foreground-muted">
                          {t("appPages.day")} {item.day} · {item.taskType.toLowerCase()}
                        </div>
                      </div>
                      <ProgressBar
                        value={item.done ? 100 : 0}
                        max={100}
                        tone={item.done ? "success" : "primary"}
                        className="hidden w-24 opacity-40 sm:block"
                      />
                      <Badge tone={item.done ? "success" : "neutral"} dot>
                        {item.done ? t("appPages.completed") : t("appPages.pending")}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}