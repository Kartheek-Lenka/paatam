import { setRequestLocale, getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getSubjectProgress } from "@/lib/queries/dashboard";
import { prisma } from "@/lib/prisma";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import {
  IconTarget,
  IconArrowRight,
  IconBookmark,
  IconCalendarDays,
  IconBookOpen,
  IconZap,
  IconAnalytics,
} from "@/components/icons";
import { cn } from "@/lib/utils";

export default async function MyPreparationPage({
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

  const [subjectProgress, exams, plan, bookmarks, revision] = await Promise.all([
    getSubjectProgress(user.id),
    prisma.userExam.findMany({
      where: { userId: user.id },
      include: { exam: { select: { slug: true, name: true, nameTe: true } } },
    }),
    prisma.studyPlan.findFirst({
      where: { userId: user.id, active: true },
      include: {
        exam: { select: { slug: true, name: true, nameTe: true } },
        items: true,
      },
    }),
    prisma.bookmark.count({ where: { userId: user.id } }),
    prisma.revisionItem.count({ where: { userId: user.id } }),
  ]);

  const primaryExam = exams.find((e) => e.isPrimary);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground">
          {t("appPages.myPrep")}
        </h1>
        <p className="mt-1 text-sm font-medium text-foreground-secondary">{t("appPages.myPrepBody")}</p>
      </div>

      {/* Exam chips */}
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="brand" className="px-3 py-1.5">
          <IconTarget className="h-3.5 w-3.5" />
          {primaryExam
            ? (locale === "te" && primaryExam.exam.nameTe ? primaryExam.exam.nameTe : primaryExam.exam.name)
            : t("appPages.all")}
        </Badge>
        {exams
          .filter((e) => !e.isPrimary)
          .map((e) => (
            <Link key={e.id} href={`/exams/${e.exam.slug}`}>
              <Badge tone="neutral" className="px-3 py-1.5 surface-interactive">
                {locale === "te" && e.exam.nameTe ? e.exam.nameTe : e.exam.name}
              </Badge>
            </Link>
          ))}
      </div>

      {/* Stat tiles */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            label: t("dash.questionsSolved"),
            value: (await prisma.questionAttempt.count({ where: { userId: user.id } })).toLocaleString(),
            icon: IconZap,
            tint: "tint-indigo",
            tc: "text-brand-active",
            href: "/practice",
          },
          {
            label: t("appPages.bookmarks"),
            value: String(bookmarks),
            icon: IconBookmark,
            tint: "tint-sky",
            tc: "text-info-foreground",
            href: "/bookmarks",
          },
          {
            label: t("appPages.revision"),
            value: String(revision),
            icon: IconCalendarDays,
            tint: "tint-amber",
            tc: "text-warning-foreground",
            href: "/revision",
          },
          {
            label: t("appPages.studyPlan"),
            value: plan ? String(plan.items.length) : "—",
            icon: IconBookOpen,
            tint: "tint-mint",
            tc: "text-success-foreground",
            href: "/study-plan",
          },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <Link key={s.label} href={s.href} className="surface surface-interactive group flex items-center gap-3.5 p-4">
              <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px]", s.tint)}>
                <Icon className={cn("h-4.5 w-4.5", s.tc)} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-display text-xl font-extrabold tabular-nums text-foreground">{s.value}</div>
                <div className="truncate text-xs font-semibold text-foreground-muted">{s.label}</div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Active plan */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-extrabold text-foreground">{t("appPages.studyPlan")}</h2>
          <Link href="/study-plan" className="text-sm font-bold text-brand hover:underline">{t("dash.viewAll")}</Link>
        </div>
        {plan ? (
          <div className="surface divide-y divide-border">
            {plan.items.slice(0, 5).map((item) => (
              <div key={item.id} className="flex items-center gap-3 px-4 py-3">
                <span className={cn("h-2.5 w-2.5 shrink-0 rounded-full", item.done ? "bg-success" : "bg-surface-muted ring-1 ring-inset ring-border-strong")} />
                <div className="min-w-0 flex-1">
                  <span className={cn("text-sm font-semibold", item.done ? "text-foreground-muted line-through" : "text-foreground")}>
                    {item.title}
                  </span>
                  <span className="ml-2 text-xs font-medium text-foreground-muted">{t("appPages.day")} {item.day}</span>
                </div>
                <Badge tone={item.done ? "success" : "neutral"} dot>{item.done ? t("appPages.completed") : t("appPages.pending")}</Badge>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title={t("appPages.planEmpty")}
            body={t("appPages.planEmptyBody")}
            icon={<IconCalendarDays className="h-5 w-5" />}
            action={
              <Link href="/study-plan"><span className="font-bold text-brand">+ {t("dash.createPlan")}</span></Link>
            }
          />
        )}
      </section>

      {/* Subject accuracy */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-extrabold text-foreground">{t("appPages.progress")}</h2>
        </div>
        {subjectProgress.length === 0 ? (
          <EmptyState title={t("appPages.noData")} body={t("appPages.noDataBody")} />
        ) : (
          <div className="surface divide-y divide-border">
            {subjectProgress.map((s) => (
              <div key={s.subject.id} className="flex items-center gap-4 px-5 py-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] tint-indigo">
                  <IconAnalytics className="h-4.5 w-4.5 text-brand-active" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-semibold text-foreground">
                      {locale === "te" && s.subject.nameTe ? s.subject.nameTe : s.subject.name}
                    </span>
                    <span className="text-sm font-bold tabular-nums text-foreground">{Math.round(s.accuracy)}%</span>
                  </div>
                  <ProgressBar value={s.accuracy} tone={s.accuracy >= 70 ? "success" : "primary"} max={100} className="mt-2" />
                  <p className="mt-1.5 text-xs font-medium text-foreground-muted">
                    {s.correct} / {s.total} {t("dash.questions")}
                  </p>
                </div>
                <Link href={`/practice?exam=${plan?.exam.slug ?? ""}`} className="text-brand">
                  <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}