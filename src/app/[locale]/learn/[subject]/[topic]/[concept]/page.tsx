import { setRequestLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getConceptBySlug, getRelatedTextbook } from "@/lib/queries/concepts";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SourceBadge } from "@/components/source-badge";
import { IconArrowRight, IconBook, IconLink, IconFlag } from "@/components/icons";
import { PracticeQuestions } from "@/components/practice-questions";

function Section({ title, body }: { title: string; body?: string | null }) {
  return (
    <SectionRow title={title}>
      <p className="whitespace-pre-line text-[1.02rem] leading-[1.8] text-foreground/90">
        {body || "—"}
      </p>
    </SectionRow>
  );
}

function SectionRow({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{title}</CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

export default async function ConceptPage({
  params,
}: {
  params: Promise<{ locale: string; subject: string; topic: string; concept: string }>;
}) {
  const { locale, subject, topic, concept: conceptSlug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const concept = await getConceptBySlug(conceptSlug);
  if (!concept) notFound();

  const L = (en?: string | null, te?: string | null) =>
    locale === "te" && te ? te : en ?? "";

  const linkedRelations = concept.relations.map((r) => r.toConcept);
  const incoming = concept.relatedFrom.map((r) => r.fromConcept);

  return (
    <div className="mx-auto max-w-[52rem] space-y-5">
      <Breadcrumbs
        items={[
          { label: t("exams.title"), href: "/exams" },
          { label: L(concept.topic?.name, concept.topic?.nameTe), href: "/syllabus/appsc-group-2" },
          { label: L(concept.name, concept.nameTe) },
        ]}
      />

      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="primary">{L(concept.subject?.name, concept.subject?.nameTe)}</Badge>
          <Badge tone="neutral">{L(concept.topic?.name, concept.topic?.nameTe)}</Badge>
          <Badge tone="neutral">{L(concept.subtopic?.name)}</Badge>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          {L(concept.name, concept.nameTe)}
        </h1>
        <p className="measure text-lg text-muted-foreground">
          {L(concept.oneLiner, concept.oneLinerTe)}
        </p>
        <SourceBadge meta={{ label: "Verified Source", verifiedAt: concept.updatedAt, official: true }} />
      </div>

      <Section title={t("learn.whyItMatters")} body={L(concept.whyItMatters, concept.whyItMattersTe)} />
      <Section title={t("learn.coreConcept")} body={L(concept.coreContent, concept.coreContentTe)} />
      <Section title={t("learn.importantFacts")} body={L(concept.importantFacts, concept.importantFactsTe)} />
      <Section title={t("learn.example")} body={L(concept.example, concept.exampleTe)} />
      <Section title={t("learn.commonConfusion")} body={L(concept.commonConfusion, concept.commonConfusionTe)} />
      <Section title={t("learn.memoryHook")} body={L(concept.memoryHook, concept.memoryHookTe)} />

      <TextbookSection />

      {(linkedRelations.length > 0 || incoming.length > 0) && (
        <SectionRow title={t("learn.connections")}>
          <div className="flex flex-wrap gap-2">
            {[...linkedRelations, ...incoming].map((c) => (
              <Link key={c.slug} href={`/learn/${subject}/${topic}/${c.slug}`}>
                <Button size="sm" variant="outline">
                  {L(c.name, c.nameTe)} <IconArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            ))}
          </div>
        </SectionRow>
      )}

      <SectionRow title={t("learn.relatedPyqs")}>
        <EmptyState
          title={t("common.notAvailable")}
          body="Previous year questions are published only after verification from official sources."
          icon={<IconFlag className="h-5 w-5" />}
        />
      </SectionRow>

      <Card className="border-primary/20 bg-primary/[0.03]">
        <CardHeader>
          <CardTitle>{t("learn.practice")}</CardTitle>
        </CardHeader>
        <CardContent>
          {concept.questions.length > 0 ? (
            <PracticeQuestions questions={concept.questions} locale={locale} />
          ) : (
            <EmptyState title={t("practice.noQuestions")} />
          )}
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-2">
        <Link href={`/practice?concept=${concept.slug}`}>
          <Button size="sm">{t("learn.practiceConcept")}</Button>
        </Link>
        <Link href={`/mocks/fundamental-rights-concept-test`}>
          <Button size="sm" variant="outline">{t("learn.conceptTest")}</Button>
        </Link>
        <Link href={`/practice?mode=revision&concept=${concept.slug}`}>
          <Button size="sm" variant="outline">{t("learn.reviseConcept")}</Button>
        </Link>
      </div>
    </div>
  );
}

async function TextbookSection() {
  const t = await getTranslations();
  const book = await getRelatedTextbook("polity");
  if (!book) return null;
  return (
    <SectionRow title={t("learn.textbookReference")}>
      <div className="flex items-start gap-3">
        <div className="mt-0.5 h-5 w-5 shrink-0">
          <IconBook className="h-5 w-5 text-primary" />
        </div>
        <div className="min-w-0">
          <div className="font-medium text-foreground">{book.title}</div>
          {book.chapters.length > 0 && (
            <div className="mt-1 text-sm text-muted-foreground">
              {book.chapters.map((ch) => ch.title).join(" · ")}
            </div>
          )}
          {book.readerUrl ? (
            <a href={book.readerUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
              {t("common.viewOfficialSource")}
              <IconLink className="h-3.5 w-3.5" />
            </a>
          ) : (
            <p className="mt-1 text-xs text-muted-foreground">{t("common.notAvailable")}</p>
          )}
        </div>
      </div>
    </SectionRow>
  );
}
