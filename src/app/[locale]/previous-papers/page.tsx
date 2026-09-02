import { setRequestLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { IconPapers, IconArrowRight, IconCalendar, IconList } from "@/components/icons";
import { cn } from "@/lib/utils";

export const metadata = { title: "Previous Year Papers" };

export default async function PreviousPapersPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ exam?: string }>;
}) {
  const { locale } = await params;
  const { exam } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations();

  const rows = (await prisma.question.findMany({
    where: { type: "REAL_PYQ", status: "VERIFIED", examId: { not: null } },
    select: {
      exam: { select: { slug: true, name: true, nameTe: true } },
      year: true,
    },
    orderBy: [{ examId: "asc" }, { year: "desc" }],
  })) as Row[];

  type Row = {
    exam: { slug: string; name: string; nameTe: string | null } | null;
    year: number | null;
  };
  type Paper = { exam: NonNullable<Row["exam"]>; years: { year: number; count: number }[] };

  const byExam = new Map<string, Paper>();
  for (const r of rows) {
    if (!r.exam || r.year == null) continue;
    let entry = byExam.get(r.exam.slug);
    if (!entry) {
      entry = { exam: r.exam, years: [] };
      byExam.set(r.exam.slug, entry);
    }
    const y = entry.years.find((e) => e.year === r.year);
    if (y) y.count++;
    else entry.years.push({ year: r.year, count: 1 });
  }
  const papers = [...byExam.values()];
  const filtered = exam ? papers.filter((p) => p.exam.slug === exam) : papers;
  const totalQ = rows.length;

  return (
    <div className="space-y-8">
      <Breadcrumbs items={[{ label: t("side.papers") }]} />

      <div className="surface relative overflow-hidden p-6 sm:p-8">
        <div className="glow-sky absolute -left-16 -top-16 h-64 w-64 opacity-70" />
        <div className="relative flex flex-wrap items-center gap-6">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-info text-white shadow-md">
            <IconPapers className="h-7 w-7" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              {t("papers.heroTitle")}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm font-medium leading-relaxed text-foreground-secondary">
              {t("papers.heroBody")}
            </p>
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-3 py-1 text-xs font-bold text-foreground-muted">
              <IconList className="h-3.5 w-3.5 text-info" />
              {totalQ} {t("papers.seen")}
            </div>
          </div>
        </div>

        <div className="relative mt-6 flex flex-wrap gap-2">
          <Link href="/previous-papers">
            <Badge tone={exam ? "neutral" : "brand"} className={cn(!exam && "ring-1 ring-inset ring-brand")}>
              {t("papers.allExams")}
            </Badge>
          </Link>
          {papers.map((p) => {
            const name = locale === "te" && p.exam.nameTe ? p.exam.nameTe : p.exam.name;
            return (
              <Link key={p.exam.slug} href={`/previous-papers?exam=${p.exam.slug}`}>
                <Badge tone={exam === p.exam.slug ? "brand" : "neutral"} className="px-3 py-1.5">
                  {name}
                </Badge>
              </Link>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title={t("papers.noResults")} body={t("papers.noResultsBody")} />
      ) : (
        filtered.map((p) => {
          const name = locale === "te" && p.exam.nameTe ? p.exam.nameTe : p.exam.name;
          return (
            <section key={p.exam.slug}>
              <div className="mb-4 flex flex-wrap items-baseline gap-3">
                <h2 className="font-display text-lg font-extrabold text-foreground">{name}</h2>
                <span className="text-xs font-semibold text-foreground-muted">
                  {p.years.reduce((n, y) => n + y.count, 0)} {t("papers.seen")}
                </span>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {p.years.map((y) => (
                  <Link
                    key={y.year}
                    href={`/practice?mode=pyq&exam=${p.exam.slug}&year=${y.year}`}
                    className="surface surface-interactive group flex items-center gap-4 p-5"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl tint-sky">
                      <IconCalendar className="h-5 w-5 text-info-foreground" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-display text-xl font-extrabold tabular-nums text-foreground">
                        {y.year}
                      </div>
                      <div className="text-xs font-semibold text-foreground-muted">
                        {y.count} {t("papers.seen")}
                      </div>
                    </div>
                    <IconArrowRight className="h-4 w-4 text-foreground-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand" />
                  </Link>
                ))}
              </div>
            </section>
          );
        })
      )}
    </div>
  );
}