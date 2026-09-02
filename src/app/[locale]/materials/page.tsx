import { setRequestLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { IconBookOpen, IconArrowRight, IconClock, IconList, IconLayers } from "@/components/icons";
import { cn } from "@/lib/utils";

export const metadata = { title: "Study Materials" };

export default async function MaterialsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ subject?: string }>;
}) {
  const { locale } = await params;
  const { subject } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations();

  const subjects = await prisma.subject.findMany({
    include: {
      topics: {
        include: {
          concepts: {
            where: { status: "VERIFIED" },
            select: {
              slug: true,
              name: true,
              nameTe: true,
              oneLiner: true,
              oneLinerTe: true,
              _count: { select: { questions: true } },
            },
            orderBy: { name: "asc" },
          },
        },
        orderBy: { displayOrder: "asc" },
      },
    },
    orderBy: { displayOrder: "asc" },
  });

  const active = subject
    ? subjects.find((s) => s.slug === subject)?.id
    : undefined;
  const filtered = subjects.filter((s) => (active ? s.id === active : true));
  const totalConcepts = subjects.reduce(
    (n, s) => n + s.topics.reduce((m, tp) => m + tp.concepts.length, 0),
    0
  );

  return (
    <div className="space-y-8">
      <Breadcrumbs items={[{ label: t("materials.breadcrumb") }]} />

      {/* Hero strip */}
      <div className="surface relative overflow-hidden p-6 sm:p-8">
        <div className="glow-indigo absolute -right-16 -top-16 h-64 w-64" />
        <div className="glow-sky absolute -bottom-20 left-1/3 h-56 w-56 opacity-60" />
        <div className="relative flex flex-wrap items-center gap-6">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand text-white shadow-md">
            <IconBookOpen className="h-7 w-7" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              {t("materials.heroTitle")}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm font-medium leading-relaxed text-foreground-secondary">
              {t("materials.heroBody")}
            </p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold text-foreground-muted">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-3 py-1">
                <IconLayers className="h-3.5 w-3.5 text-brand" />
                {totalConcepts} {t("materials.concepts")}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-3 py-1">
                <IconList className="h-3.5 w-3.5 text-info" />
                {subjects.reduce((n, s) => n + s.topics.length, 0)} {t("materials.topics")}
              </span>
            </div>
          </div>
        </div>

        {/* Subject filter chips */}
        <div className="relative mt-6 flex flex-wrap gap-2">
          <Link href="/materials">
            <Badge
              tone={active ? "neutral" : "brand"}
              className={cn(!active && "ring-1 ring-inset ring-brand")}
            >
              {t("materials.allSubjects")}
            </Badge>
          </Link>
          {subjects.map((s) => {
            const name = locale === "te" && s.nameTe ? s.nameTe : s.name;
            const isActive = active === s.id;
            return (
              <Link key={s.id} href={`/materials?subject=${s.slug}`}>
                <Badge tone={isActive ? "brand" : "neutral"} className="px-3 py-1.5">
                  {name}
                </Badge>
              </Link>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title={t("materials.noResults")} body={t("materials.noResultsBody")} />
      ) : (
        filtered.map((s) => {
          const subjectName = locale === "te" && s.nameTe ? s.nameTe : s.name;
          const topics = s.topics.filter((tp) => tp.concepts.length > 0);
          if (topics.length === 0) return null;
          return (
            <section key={s.id}>
              <div className="mb-4 flex items-baseline gap-3">
                <h2 className="font-display text-lg font-extrabold text-foreground">{subjectName}</h2>
                <span className="text-xs font-semibold text-foreground-muted">
                  {topics.reduce((n, tp) => n + tp.concepts.length, 0)} {t("materials.concepts")}
                </span>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {topics.flatMap((tp) =>
                  tp.concepts.map((c) => {
                    const name = locale === "te" && c.nameTe ? c.nameTe : c.name;
                    const oneLiner = locale === "te" && c.oneLinerTe ? c.oneLinerTe : c.oneLiner;
                    const topicName =
                      locale === "te" && tp.nameTe ? tp.nameTe : tp.name;
                    return (
                      <Link
                        key={c.slug}
                        href={`/learn/${s.slug}/${tp.slug}/${c.slug}`}
                        className="surface surface-interactive group flex flex-col gap-3 p-5"
                      >
                        <div className="flex items-center justify-between">
                          <Badge tone="tint-indigo">{topicName}</Badge>
                          <IconBookOpen className="h-5 w-5 text-brand transition-transform group-hover:-rotate-6" />
                        </div>
                        <div>
                          <h3 className="font-display text-[1.02rem] font-extrabold leading-snug text-foreground">
                            {name}
                          </h3>
                          {oneLiner && (
                            <p className="mt-1.5 line-clamp-2 text-sm font-medium leading-relaxed text-foreground-secondary">
                              {oneLiner}
                            </p>
                          )}
                        </div>
                        <div className="mt-auto flex items-center justify-between">
                          <div className="flex items-center gap-3 text-xs font-semibold text-foreground-muted">
                            <span className="inline-flex items-center gap-1">
                              <IconClock className="h-3.5 w-3.5" />
                              {t("materials.estimated")}
                            </span>
                            <span>{c._count.questions} {t("materials.questions")}</span>
                          </div>
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-brand">
                            {t("materials.startReading")}
                            <IconArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                          </span>
                        </div>
                      </Link>
                    );
                  })
                )}
              </div>
            </section>
          );
        })
      )}
    </div>
  );
}