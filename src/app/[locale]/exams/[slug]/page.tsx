import { setRequestLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getExamBySlug } from "@/lib/queries/exams";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { EmptyState } from "@/components/ui/empty-state";
import {
  IconShield,
  IconArrowRight,
  IconTarget,
  IconLayers,
  IconList,
  IconBookOpen,
  IconTimer,
  IconGauge,
  IconBookmark,
} from "@/components/icons";
import { cn } from "@/lib/utils";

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

  const quickLinks = [
    { label: t("exams.syllabus"), href: `/syllabus/${exam.slug}`, icon: IconBookmark, primary: true },
    { label: t("exams.practice"), href: `/practice?exam=${exam.slug}`, icon: IconTarget, primary: false },
    { label: t("exams.mocks"), href: `/mocks?exam=${exam.slug}`, icon: IconGauge, primary: false },
  ];

  return (
    <div className="space-y-8">
      <Breadcrumbs
        items={[
          { label: t("exams.title"), href: "/exams" },
          { label: name },
        ]}
      />

      {/* Hero */}
      <div className="surface relative overflow-hidden p-6 sm:p-8">
        <div className="glow-indigo absolute -right-16 -top-16 h-64 w-64" />
        <div className="glow-sky absolute -bottom-24 right-1/3 h-56 w-56 opacity-50" />
        <div className="relative flex flex-wrap items-start justify-between gap-6">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="tint-indigo">{exam.family.name}</Badge>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground-muted">
                <IconShield className="h-3.5 w-3.5 text-success" />
                {exam.lastVerifiedAt
                  ? `${t("exams.lastVerified")} ${exam.lastVerifiedAt.toLocaleDateString()}`
                  : t("exams.notVerified")}
              </span>
            </div>
            <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              {name}
            </h1>
            {exam.description && (
              <p className="mt-2 max-w-2xl text-sm font-medium leading-relaxed text-foreground-secondary">
                {exam.description}
              </p>
            )}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-3 py-1 text-xs font-bold text-foreground-muted">
                <IconLayers className="h-3.5 w-3.5 text-brand" />
                {exam._count.papers} {t("exams.stages")}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-3 py-1 text-xs font-bold text-foreground-muted">
                <IconList className="h-3.5 w-3.5 text-info" />
                {exam._count.questions} {t("syllabus.questions")}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-3 py-1 text-xs font-bold text-foreground-muted">
                <IconGauge className="h-3.5 w-3.5 text-success" />
                {exam._count.mocks} {t("exams.mocks")}
              </span>
            </div>
          </div>
        </div>

        <div className="relative mt-6 flex flex-wrap gap-2">
          {quickLinks.map((q) => {
            const Icon = q.icon;
            return (
              <Link key={q.label} href={q.href}>
                <Button
                  size="sm"
                  variant={q.primary ? "primary" : "outline"}
                  className={cn(q.primary && "shadow-md shadow-brand/25")}
                >
                  <Icon className="h-4 w-4" />
                  {q.label}
                  <IconArrowRight className="h-3.5 w-3.5 opacity-60" />
                </Button>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Stage timeline */}
      <section>
        <div className="mb-4 flex items-baseline gap-3">
          <h2 className="font-display text-lg font-extrabold text-foreground">{t("exams.stages")}</h2>
          <span className="text-xs font-semibold text-foreground-muted">
            {exam.stages.length} {t("exams.stages")}
          </span>
        </div>
        {exam.stages.length === 0 ? (
          <EmptyState title={t("common.notPublished")} />
        ) : (
          <div className="space-y-4">
            {exam.stages.map((stage, i) => (
              <div key={stage.id} className="surface relative p-5 pl-8">
                <div className="absolute left-4 top-6 h-3 w-3 rounded-full bg-brand ring-4 ring-brand-soft" />
                <div className="flex items-center gap-2">
                  <Badge tone="tint-indigo">Stage {i + 1}</Badge>
                  <span className="text-xs font-semibold uppercase tracking-wider text-foreground-muted">
                    {i === 0 ? "Preliminary" : i === exam.stages.length - 1 && exam.stages.length > 2 ? "Final" : "Main"}
                  </span>
                </div>
                <div className="mt-2 text-sm font-bold text-foreground">
                  {locale === "te" && stage.nameTe ? stage.nameTe : stage.name}
                </div>
                {stage.papers.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {stage.papers.map((paper) => (
                      <li key={paper.id}>
                        <span className="inline-flex items-center gap-1.5 rounded-[10px] border border-border bg-surface-muted px-3 py-1.5 text-xs font-semibold text-foreground-secondary">
                          <IconBookOpen className="h-3.5 w-3.5 text-brand" />
                          {locale === "te" && paper.nameTe ? paper.nameTe : paper.name}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Pattern */}
      <section>
        <div className="mb-4 flex items-baseline gap-3">
          <h2 className="font-display text-lg font-extrabold text-foreground">{t("exams.pattern")}</h2>
        </div>
        {patterns.length === 0 ? (
          <EmptyState title={t("common.notPublished")} body={t("exams.notVerified")} />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {patterns.map((pattern) =>
              pattern.versions.map((v) => (
                <div key={v.id} className="surface p-5">
                  <div className="flex flex-wrap gap-2">
                    <Badge tone="tint-sky">
                      <IconList className="h-3.5 w-3.5" />
                      {v.totalQuestions ?? "—"} {t("syllabus.questions")}
                    </Badge>
                    <Badge tone="tint-mint">
                      <IconGauge className="h-3.5 w-3.5" />
                      {v.totalMarks ?? "—"} {t("mocks.marking")}
                    </Badge>
                    {v.durationMinutes ? (
                      <Badge tone="tint-amber">
                        <IconTimer className="h-3.5 w-3.5" />
                        {v.durationMinutes} {t("mocks.duration")}
                      </Badge>
                    ) : null}
                    <Badge tone={v.negativeMarking ? "warning" : "success"} dot>
                      {t("mocks.negativeMarking")}
                    </Badge>
                  </div>
                  {pattern.sourceDescription && (
                    <p className="mt-3 text-sm font-medium leading-relaxed text-foreground-secondary">
                      {pattern.sourceDescription}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </section>

      {/* Row of lead-actions */}
      <section className="grid gap-4 sm:grid-cols-3">
        {[
          {
            title: t("exams.syllabus"),
            body: t("syllabus.title"),
            href: `/syllabus/${exam.slug}`,
            icon: IconBookmark,
            tint: "tint-indigo",
            tc: "text-brand-active",
          },
          {
            title: t("exams.previousPapers"),
            body: t("papers.heroTitle"),
            href: `/previous-papers?exam=${exam.slug}`,
            icon: IconBookOpen,
            tint: "tint-sky",
            tc: "text-info-foreground",
          },
          {
            title: t("exams.practice"),
            body: t("practice.subtitle"),
            href: `/practice?exam=${exam.slug}`,
            icon: IconTarget,
            tint: "tint-mint",
            tc: "text-success-foreground",
          },
        ].map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.title}
              href={c.href}
              className="surface surface-interactive group flex items-center gap-4 p-5"
            >
              <div className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px]", c.tint)}>
                <Icon className={cn("h-5 w-5", c.tc)} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-bold text-foreground">{c.title}</div>
                <div className="truncate text-xs font-medium text-foreground-muted">{c.body}</div>
              </div>
              <IconArrowRight className="h-4 w-4 text-foreground-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand" />
            </Link>
          );
        })}
      </section>
    </div>
  );
}