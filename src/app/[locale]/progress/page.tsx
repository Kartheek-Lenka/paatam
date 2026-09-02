import { setRequestLocale, getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProgressBar } from "@/components/ui/progress-bar";
import { ProgressRing } from "@/components/ui/progress-ring";
import { EmptyState } from "@/components/ui/empty-state";
import { IconTarget, IconArrowRight, IconFlame } from "@/components/icons";

export default async function ProgressPage({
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

  const [attempts, mockCount] = await Promise.all([
    prisma.questionAttempt.findMany({
      where: { userId: user.id, isCorrect: { not: null } },
      select: {
        isCorrect: true,
        timeMs: true,
        question: { select: { topic: { select: { slug: true, name: true, nameTe: true } } } },
      },
    }),
    prisma.mockAttempt.count({ where: { userId: user.id, submittedAt: { not: null } } }),
  ]);

  const byTopic = new Map<string, { total: number; correct: number }>();
  let totalCorrect = 0;
  let totalMs = 0;
  for (const a of attempts) {
    const sid = a.question?.topic?.slug ?? "other";
    const cur = byTopic.get(sid) ?? { total: 0, correct: 0 };
    cur.total++;
    if (a.isCorrect) { cur.correct++; totalCorrect++; }
    byTopic.set(sid, cur);
    totalMs += a.timeMs ?? 0;
  }

  const topics = [...byTopic.entries()]
    .map(([slug, d]) => {
      const a = attempts.find((x) => x.question?.topic?.slug === slug)?.question?.topic;
      const name = a ? (locale === "te" && a.nameTe ? a.nameTe : a.name) : slug;
      return { slug, name, total: d.total, correct: d.correct, accuracy: (d.correct / d.total) * 100 };
    })
    .sort((a, b) => a.accuracy - b.accuracy);

  const overallAcc = attempts.length ? (totalCorrect / attempts.length) * 100 : 0;
  const studyHours = totalMs / 3_600_000;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground">{t("appPages.progress")}</h1>
        <p className="mt-1 text-sm font-medium text-foreground-secondary">{t("appPages.progressBody")}</p>
      </div>

      {attempts.length === 0 ? (
        <EmptyState title={t("appPages.noData")} body={t("appPages.noDataBody")} icon={<IconTarget className="h-5 w-5" />} />
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-[1.3fr_2fr]">
            <div className="surface relative overflow-hidden p-6">
              <div className="glow-indigo absolute -right-10 -top-10 h-44 w-44" />
              <div className="relative flex items-center gap-5">
                <ProgressRing value={overallAcc} size={120} stroke={10} tone="primary" sublabel={t("dash.accuracy")} />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <IconFlame className="h-5 w-5 text-warning" />
                    <span className="font-display text-2xl font-extrabold tabular-nums text-foreground">{attempts.length}</span>
                    <span className="text-sm font-semibold text-foreground-secondary">{t("dash.questionsSolved")}</span>
                  </div>
                  <div className="mt-2 text-sm font-semibold text-foreground-secondary">{studyHours.toFixed(1)}h</div>
                  <div className="mt-1 text-sm font-semibold text-foreground-secondary">{mockCount} {t("dash.mockTests")}</div>
                </div>
              </div>
            </div>

            <div className="surface p-6">
              <h3 className="font-display text-sm font-bold text-foreground">{t("appPages.progress")}</h3>
              <p className="text-xs font-medium text-foreground-muted">{t("dash.accuracy")}</p>
              <div className="mt-4">
                <div className="flex items-center justify-between text-sm font-semibold">
                  <span className="text-foreground">{t("dash.overall")}</span>
                  <span className="tabular-nums text-foreground">{Math.round(overallAcc)}%</span>
                </div>
                <ProgressBar value={overallAcc} tone={overallAcc >= 70 ? "success" : "primary"} max={100} className="mt-1.5" />
              </div>
              <Link href="/analytics" className="mt-5 inline-flex items-center gap-1 text-sm font-bold text-brand hover:underline">
                {t("dash.viewAll")}
                <IconArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <section>
            <div className="mb-3 flex items-baseline gap-3">
              <h2 className="font-display text-lg font-extrabold text-foreground">{t("dash.weakTopics")}</h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {topics.slice(0, 9).map((tp) => (
                <div key={tp.slug} className="surface p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-foreground">{tp.name}</span>
                    <span className="text-sm font-bold tabular-nums text-foreground">{Math.round(tp.accuracy)}%</span>
                  </div>
                  <ProgressBar value={tp.accuracy} tone={tp.accuracy >= 70 ? "success" : tp.accuracy >= 40 ? "warning" : "error"} max={100} className="mt-2" />
                  <p className="mt-1.5 text-xs font-medium text-foreground-muted">
                    {tp.correct} / {tp.total} {t("dash.questions")}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}