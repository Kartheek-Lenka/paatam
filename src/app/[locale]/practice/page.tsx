import { setRequestLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PracticeQuestions, type PracticeQuestion } from "@/components/practice-questions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";

const modes = [
  { key: "quick", label: "practice.quick" },
  { key: "pyq", label: "practice.pyq" },
  { key: "revision", label: "practice.revision" },
  { key: "mixed", label: "practice.mixed" },
];

export default async function PracticePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ mode?: string; concept?: string; topic?: string; exam?: string }>;
}) {
  const { locale } = await params;
  const { mode, concept, topic, exam } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations();

  const where: Record<string, unknown> = { status: "VERIFIED" };
  if (mode === "pyq") where.type = "REAL_PYQ";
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
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: t("practice.title") }]} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          {t("practice.title")}
        </h1>
      </div>

      <div className="flex flex-wrap gap-2">
        {modes.map((m) => {
          const active = (mode || "") === m.key;
          return (
            <Link key={m.key} href={`/practice${m.key ? `?mode=${m.key}` : ""}`}>
              <Button size="sm" variant={active ? "primary" : "outline"}>
                {t(m.label)}
              </Button>
            </Link>
          );
        })}
      </div>

      {questions.length === 0 ? (
        <EmptyState title={t("practice.noQuestions")} body={t("common.notAvailable")} />
      ) : (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>{t("practice.title")}</CardTitle>
            <Badge tone="neutral">{questions.length} {t("syllabus.questions")}</Badge>
          </CardHeader>
          <CardContent>
            <PracticeQuestions questions={questions} locale={locale} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
