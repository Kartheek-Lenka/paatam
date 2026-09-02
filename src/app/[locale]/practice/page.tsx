import { setRequestLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PracticeQuestions, type PracticeQuestion } from "@/components/practice-questions";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { IconZap, IconPapers, IconRefresh, IconLayers, IconArrowRight } from "@/components/icons";
import { cn } from "@/lib/utils";

const modes = [
  { key: "quick", label: "practice.quick", icon: IconZap, tint: "tint-indigo", tc: "text-brand-active" },
  { key: "pyq", label: "practice.pyq", icon: IconPapers, tint: "tint-sky", tc: "text-info-foreground" },
  { key: "revision", label: "practice.revision", icon: IconRefresh, tint: "tint-mint", tc: "text-success-foreground" },
  { key: "mixed", label: "practice.mixed", icon: IconLayers, tint: "tint-amber", tc: "text-warning-foreground" },
];

export default async function PracticePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ mode?: string; concept?: string; topic?: string; exam?: string; year?: string }>;
}) {
  const { locale } = await params;
  const { mode, concept, topic, exam, year } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations();

  const where: Record<string, unknown> = { status: "VERIFIED" };
  if (mode === "pyq") where.type = "REAL_PYQ";
  if (year) where.year = Number(year);
  if (concept) {
    const c = await prisma.concept.findUnique({ where: { slug: concept } });
    if (c) where.conceptId = c.id;
  }
  if (topic) {
    const tp = await prisma.topic.findUnique({ where: { slug: topic } });
    if (tp) where.topicId = tp.id;
  }
  if (exam) {
    const e = await prisma.exam.findUnique({ where: { slug: exam } });
    if (e) where.examId = e.id;
  }

  const questions = (await prisma.question.findMany({
    where,
    include: {
      options: { orderBy: { index: "asc" } },
      explanation: true,
      topic: { select: { slug: true, name: true, nameTe: true } },
      exam: { select: { slug: true, name: true, nameTe: true } },
    },
    take: 10,
    orderBy: { createdAt: "asc" },
  })) as PracticeQuestion[];

  return (
    <div className="space-y-8">
      <Breadcrumbs items={[{ label: t("practice.title") }]} />

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground">
            {t("practice.title")}
          </h1>
          <p className="mt-1 text-sm font-medium text-foreground-secondary">
            {t("practice.subtitle")}
          </p>
        </div>
      </div>

      {/* Mode picker */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {modes.map((m) => {
          const active = mode === m.key;
          const Icon = m.icon;
          const has = questions.length;
          return (
            <Link
              key={m.key}
              href={`/practice${m.key ? `?mode=${m.key}` : ""}`}
              className={cn(
                "surface surface-interactive group flex items-center gap-4 p-4",
                active && "ring-2 ring-inset ring-brand bg-brand-soft/40"
              )}
            >
              <div className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px]", m.tint)}>
                <Icon className={cn("h-5 w-5", m.tc)} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate font-bold text-foreground">{t(m.label)}</div>
                <div className="text-xs font-semibold text-foreground-muted">{has} {t("syllabus.questions")}</div>
              </div>
              <IconArrowRight className="h-4 w-4 text-foreground-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand" />
            </Link>
          );
        })}
      </div>

      {mode && (
        <div className="flex flex-wrap items-center gap-2">
          {mode === "pyq" && year && (
            <Badge tone="tint-sky" dot>{year}</Badge>
          )}
          {exam && <Badge tone="neutral">{exam}</Badge>}
        </div>
      )}

      {questions.length === 0 ? (
        <EmptyState title={t("practice.noQuestions")} body={t("common.notAvailable")} />
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-[1.05rem] font-bold text-foreground">
              {t("practice.title")}
              <span className="ml-2 text-sm font-semibold text-foreground-muted">
                {questions.length} {t("syllabus.questions")}
              </span>
            </h2>
            <Link href="/practice" className="text-sm font-bold text-brand hover:underline">
              {t("practice.reset")}
            </Link>
          </div>
          <PracticeQuestions questions={questions} locale={locale} />
        </div>
      )}
    </div>
  );
}