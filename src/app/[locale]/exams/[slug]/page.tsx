import { setRequestLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getExamBySlug } from "@/lib/queries/exams";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { EmptyState } from "@/components/ui/empty-state";
import { IconShield, IconArrowRight } from "@/components/icons";

export default async function ExamDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const exam = await getExamBySlug(slug);
  if (!exam) notFound();

  const name = locale === "te" && exam.nameTe ? exam.nameTe : exam.name;
  const patterns = exam.patterns.filter((p) => p.isActive);

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: t("exams.title"), href: "/exams" },
          { label: name },
        ]}
      />

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">{name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{exam.description}</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <IconShield className="h-4 w-4" />
          {exam.lastVerifiedAt
            ? `${t("exams.lastVerified")} ${exam.lastVerifiedAt.toLocaleDateString()}`
            : t("exams.notVerified")}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link href={`/syllabus/${exam.slug}`}>
          <Button size="sm">{t("exams.syllabus")}</Button>
        </Link>
        <Link href={`/practice?exam=${exam.slug}`}>
          <Button size="sm" variant="outline">{t("exams.practice")}</Button>
        </Link>
        <Link href={`/mocks?exam=${exam.slug}`}>
          <Button size="sm" variant="outline">{t("exams.mocks")}</Button>
        </Link>
      </div>

      {/* Overview */}
      <Card>
        <CardHeader>
          <CardTitle>{t("exams.overview")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-2">
            <Badge tone="primary">{exam.conductingBody}</Badge>
            <Badge tone="neutral">{exam.family.name}</Badge>
          </div>
          <div className="text-sm text-muted-foreground">
            {exam.officialUrl ? (
              <a href={exam.officialUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary hover:underline">
                {t("exams.officialSource")} <IconArrowRight className="h-3.5 w-3.5" />
              </a>
            ) : (
              t("common.notAvailable")
            )}
          </div>
        </CardContent>
      </Card>

      {/* Stages */}
      <Card>
        <CardHeader>
          <CardTitle>{t("exams.stages")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {exam.stages.length === 0 ? (
            <EmptyState title={t("common.notPublished")} />
          ) : (
            exam.stages.map((stage, i) => (
              <div key={stage.id} className="border-l-2 border-border pl-4">
                <div className="text-sm font-medium text-foreground">
                  {i + 1}. {locale === "te" && stage.nameTe ? stage.nameTe : stage.name}
                </div>
                <ul className="mt-1 list-disc pl-5 text-sm text-muted-foreground">
                  {stage.papers.map((paper) => (
                    <li key={paper.id}>
                      {locale === "te" && paper.nameTe ? paper.nameTe : paper.name}
                    </li>
                  ))}
                </ul>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* Pattern */}
      <Card>
        <CardHeader>
          <CardTitle>{t("exams.pattern")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {patterns.length === 0 ? (
            <EmptyState title={t("common.notPublished")} body={t("exams.notVerified")} />
          ) : (
            patterns.map((pattern) =>
              pattern.versions.map((v) => (
                <div key={v.id} className="rounded-[var(--radius-card)] border border-border p-4">
                  <div className="flex flex-wrap gap-2 text-sm">
                    <Badge tone="secondary">{v.totalQuestions ?? "—"} {t("syllabus.questions")}</Badge>
                    <Badge tone="secondary">{v.totalMarks ?? "—"} {t("mocks.marking")}</Badge>
                    {v.durationMinutes && <Badge tone="neutral">{v.durationMinutes} {t("mocks.duration")}</Badge>}
                    <Badge tone={v.negativeMarking ? "warning" : "success"}>
                      {t("mocks.negativeMarking")}: {v.negativeMarking ? "✓" : "✗"}
                    </Badge>
                  </div>
                  {pattern.sourceDescription && (
                    <p className="mt-2 text-xs text-muted-foreground">{pattern.sourceDescription}</p>
                  )}
                </div>
              ))
            )
          )}
        </CardContent>
      </Card>
    </div>
  );
}
