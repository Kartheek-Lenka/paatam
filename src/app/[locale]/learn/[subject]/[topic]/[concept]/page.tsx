import { setRequestLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getConceptBySlug, getRelatedTextbook } from "@/lib/queries/concepts";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SourceBadge } from "@/components/source-badge";
import { IconArrowRight, IconBook, IconLink, IconFlag, IconTarget, IconRefresh, IconGauge } from "@/components/icons";
import { PracticeQuestions } from "@/components/practice-questions";
import { cn } from "@/lib/utils";

function ReaderSection({
  n,
  title,
  body,
  tone = "tint-indigo",
}: {
  n: number;
  title: string;
  body?: string | null;
  tone?: string;
}) {
  return (
    <section className="surface p-6">
      <div className="mb-3 flex items-center gap-3">
        <span className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold", tone)}>
          {n}
        </span>
        <h2 className="font-display text-lg font-extrabold text-foreground">{title}</h2>
      </div>
      {body ? (
        <p className="whitespace-pre-line text-[1.02rem] leading-[1.85] text-foreground/90">
          {body}
        </p>
      ) : (
        <p className="text-sm font-medium text-foreground-muted">—</p>
      )}
    </section>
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

  const actions = [
    { label: t("learn.practiceConcept"), href: `/practice?concept=${concept.slug}`, icon: IconTarget, primary: true },
    { label: t("learn.conceptTest"), href: `/practice?concept=${concept.slug}`, icon: IconGauge, primary: false },
    { label: t("learn.reviseConcept"), href: `/practice?mode=revision&concept=${concept.slug}`, icon: IconRefresh, primary: false },
  ];

  return (
    <div className="mx-auto max-w-[44rem] space-y-8">
      <Breadcrumbs
        items={[
          { label: t("materials.breadcrumb"), href: "/materials" },
          { label: L(concept.topic?.name, concept.topic?.nameTe), href: `/materials?subject=${concept.subject?.slug ?? ""}` },
          { label: L(concept.name, concept.nameTe) },
        ]}
      />

      {/* Reader header */}
      <header>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="tint-indigo">{L(concept.subject?.name, concept.subject?.nameTe)}</Badge>
          <Badge tone="neutral">{L(concept.topic?.name, concept.topic?.nameTe)}</Badge>
          {concept.subtopic && <Badge tone="neutral">{L(concept.subtopic.name)}</Badge>}
        </div>
        <h1 className="mt-3 font-display text-3xl font-extrabold leading-tight tracking-tight text-foreground sm:text-4xl">
          {L(concept.name, concept.nameTe)}
        </h1>
        {concept.oneLiner && (
          <p className="mt-2 text-lg font-medium leading-relaxed text-foreground-secondary">
            {L(concept.oneLiner, concept.oneLinerTe)}
          </p>
        )}
        <div className="mt-4">
          <SourceBadge meta={{ label: "Verified Source", verifiedAt: concept.updatedAt, official: true }} />
        </div>
      </header>

      {/* Topic progress dots */}
      <div className="flex items-center gap-1.5">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <span key={i} className="h-1.5 rounded-full bg-surface-muted" style={{ width: "1rem" }} />
        ))}
      </div>

      <div className="space-y-5">
        <ReaderSection n={1} title={t("learn.whyItMatters")} body={L(concept.whyItMatters, concept.whyItMattersTe)} />
        <ReaderSection n={2} title={t("learn.coreConcept")} body={L(concept.coreContent, concept.coreContentTe)} />
        <ReaderSection n={3} title={t("learn.importantFacts")} body={L(concept.importantFacts, concept.importantFactsTe)} tone="tint-sky" />
        <ReaderSection n={4} title={t("learn.example")} body={L(concept.example, concept.exampleTe)} tone="tint-mint" />
        <ReaderSection n={5} title={t("learn.commonConfusion")} body={L(concept.commonConfusion, concept.commonConfusionTe)} tone="tint-amber" />
        <ReaderSection n={6} title={t("learn.memoryHook")} body={L(concept.memoryHook, concept.memoryHookTe)} tone="tint-rose" />
      </div>

      <TextbookSection />

      {(linkedRelations.length > 0 || incoming.length > 0) && (
        <section className="surface p-6">
          <h2 className="font-display text-lg font-extrabold text-foreground">{t("learn.connections")}</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {[...linkedRelations, ...incoming].map((c) => (
              <Link key={c.slug} href={`/learn/${subject}/${topic}/${c.slug}`}>
                <Button size="sm" variant="outline">
                  {L(c.name, c.nameTe)} <IconArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="surface p-6">
        <h2 className="font-display text-lg font-extrabold text-foreground">{t("learn.relatedPyqs")}</h2>
        <div className="mt-4">
          <EmptyState
            title={t("common.notAvailable")}
            body="Previous year questions are published only after verification from official sources."
            icon={<IconFlag className="h-5 w-5" />}
          />
        </div>
      </section>

      {/* Practice */}
      <section className="rounded-[var(--radius-card)] border border-brand/20 bg-brand-soft/30 p-6">
        <h2 className="font-display text-lg font-extrabold text-foreground">{t("learn.practice")}</h2>
        <div className="mt-4">
          {concept.questions.length > 0 ? (
            <PracticeQuestions questions={concept.questions} locale={locale} />
          ) : (
            <EmptyState title={t("practice.noQuestions")} />
          )}
        </div>
      </section>

      {/* Action bar */}
      <div className="flex flex-wrap items-center gap-4 border-t border-border pt-6">
        {actions.map((a) => {
          const Icon = a.icon;
          return (
            <Link key={a.label} href={a.href}>
              <Button size="sm" variant={a.primary ? "primary" : "outline"}>
                <Icon className="h-4 w-4" />
                {a.label}
                <IconArrowRight className="h-3.5 w-3.5 opacity-60" />
              </Button>
            </Link>
          );
        })}
        <div className="ml-auto flex items-center gap-2 text-xs font-semibold text-foreground-muted">
          <IconBook className="h-4 w-4 text-brand" />
          {t("materials.breadcrumb")}
        </div>
      </div>
    </div>
  );
}

async function TextbookSection() {
  const t = await getTranslations();
  const book = await getRelatedTextbook("polity");
  if (!book) return null;
  return (
    <section className="surface flex items-start gap-4 p-6">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] tint-sky">
        <IconBook className="h-5 w-5 text-info-foreground" />
      </div>
      <div className="min-w-0 flex-1">
        <h2 className="font-display text-base font-bold text-foreground">{t("learn.textbookReference")}</h2>
        <div className="mt-1 font-medium text-foreground">{book.title}</div>
        {book.chapters.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-2 text-xs font-semibold text-foreground-muted">
            {book.chapters.map((ch) => (
              <span key={ch.id} className="rounded-full bg-surface-muted px-2.5 py-1">{ch.title}</span>
            ))}
          </div>
        )}
        {book.readerUrl ? (
          <a href={book.readerUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-brand hover:underline">
            {t("common.viewOfficialSource")}
            <IconLink className="h-3.5 w-3.5" />
          </a>
        ) : (
          <p className="mt-1 text-xs font-medium text-foreground-muted">{t("common.notAvailable")}</p>
        )}
      </div>
    </section>
  );
}