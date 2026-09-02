import { setRequestLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { getMockTestBySlug } from "@/lib/queries/questions";
import { MockRunner, type MockQuestionClient } from "@/components/mock-runner";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { IconTimer, IconList, IconGauge, IconInfo } from "@/components/icons";

export default async function MockPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const mock = await getMockTestBySlug(slug);
  if (!mock) notFound();
  const version = mock.versions[0];
  const questions: MockQuestionClient[] = (version?.questions ?? []).map((mq) => ({
    id: mq.question.id,
    question: mq.question.question,
    options: mq.question.options.map((o) => ({ index: o.index, text: o.text })),
  }));

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: t("mocks.title"), href: "/mocks" },
          { label: mock.title },
        ]}
      />

      {/* Exam chrome header */}
      <header className="surface relative overflow-hidden p-5 sm:p-6">
        <div className="glow-indigo absolute -right-12 -top-12 h-48 w-48" />
        <div className="relative flex flex-wrap items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] bg-brand text-white shadow-md">
            <IconGauge className="h-6 w-6" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
              {mock.title}
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-foreground-muted">
              <span className="inline-flex items-center gap-1.5">
                <IconList className="h-3.5 w-3.5 text-brand" />
                {questions.length} {t("syllabus.questions")}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <IconTimer className="h-3.5 w-3.5 text-info" />
                {mock.durationMinutes ?? "—"} {t("mocks.duration")}
              </span>
              <Badge tone="tint-sky" className="gap-1">
                <IconGauge className="h-3 w-3" />
                +{mock.markedPerCorrect} / −{mock.negativePerWrong}
              </Badge>
            </div>
          </div>
        </div>
      </header>

      {mock.description && (
        <div className="surface flex items-start gap-3 p-4">
          <IconInfo className="mt-0.5 h-4 w-4 shrink-0 text-info" />
          <p className="whitespace-pre-line text-sm font-medium leading-relaxed text-foreground/85">
            {mock.description}
          </p>
        </div>
      )}

      <MockRunner
        questions={questions}
        mockVersionId={version?.id ?? ""}
        durationMinutes={mock.durationMinutes}
      />
    </div>
  );
}