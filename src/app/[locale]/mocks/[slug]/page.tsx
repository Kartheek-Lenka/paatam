import { setRequestLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { getMockTestBySlug } from "@/lib/queries/questions";
import { MockRunner, type MockQuestionClient } from "@/components/mock-runner";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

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
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">{mock.title}</h1>
        <p className="text-muted-foreground">{mock.description}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("mocks.instructions")}</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-foreground/85">
          <p className="whitespace-pre-line">
            {mock.description ??
              "Answer all questions before the timer runs out. The test is submitted automatically when time expires."}
          </p>
        </CardContent>
      </Card>

      <MockRunner
        questions={questions}
        mockVersionId={version?.id ?? ""}
        durationMinutes={mock.durationMinutes}
      />
    </div>
  );
}
