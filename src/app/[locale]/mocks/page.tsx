import { setRequestLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { getMockTests } from "@/lib/queries/questions";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { EmptyState } from "@/components/ui/empty-state";
import { IconTimer, IconArrowRight, IconGauge, IconList } from "@/components/icons";
import { cn } from "@/lib/utils";

export default async function MocksPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ type?: string; exam?: string }>;
}) {
  const { locale } = await params;
  const { type, exam } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations();

  const mocks = await getMockTests(type);
  const visible = exam ? mocks.filter((m) => m.exam?.slug === exam) : mocks;
  const types = [...new Set(mocks.map((m) => m.type))];

  return (
    <div className="space-y-8">
      <Breadcrumbs items={[{ label: t("mocks.title") }]} />

      <div className="surface relative overflow-hidden p-6 sm:p-8">
        <div className="glow-indigo absolute -left-16 -top-16 h-64 w-64" />
        <div className="relative flex flex-wrap items-center gap-6">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand text-white shadow-md">
            <IconGauge className="h-7 w-7" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              {t("mocks.heroTitle")}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm font-medium leading-relaxed text-foreground-secondary">
              {t("mocks.heroBody")}
            </p>
          </div>
        </div>

        <div className="relative mt-6 flex flex-wrap gap-2">
          <Link href="/mocks">
            <Badge tone={type ? "neutral" : "brand"} className={cn("px-3 py-1.5", !type && "ring-1 ring-inset ring-brand")}>
              {t("mocks.allTypes")}
            </Badge>
          </Link>
          {types.map((tp) => (
            <Link key={tp} href={`/mocks${tp ? `?type=${tp}` : ""}`}>
              <Badge tone={type === tp ? "brand" : "neutral"} className="px-3 py-1.5">
                {tp.replaceAll("_", " ").toLowerCase()}
              </Badge>
            </Link>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState title={t("mocks.noneYet")} body={t("common.notAvailable")} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((mock) => {
            const version = mock.versions[0];
            const count = version?._count.questions ?? 0;
            const title = mock.title.split("—")[0].trim();
            return (
              <Link
                key={mock.id}
                href={`/mocks/${mock.slug}`}
                className="surface surface-interactive group flex flex-col gap-4 p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 flex-wrap gap-1.5">
                    <Badge tone="tint-sky">{title || mock.type.replaceAll("_", " ")}</Badge>
                    {mock.exam && <Badge tone="neutral">{mock.exam.name}</Badge>}
                  </div>
                  <IconList className="h-5 w-5 shrink-0 text-brand transition-transform group-hover:-rotate-6" />
                </div>
                <div>
                  <h2 className="font-display text-[1.05rem] font-extrabold leading-snug text-foreground">
                    {mock.title}
                  </h2>
                  {mock.description && (
                    <p className="mt-1.5 line-clamp-2 text-sm font-medium leading-relaxed text-foreground-secondary">
                      {mock.description}
                    </p>
                  )}
                </div>
                <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-semibold text-foreground-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <IconTimer className="h-3.5 w-3.5 text-info" />
                    {mock.durationMinutes ?? "—"} {t("mocks.duration")}
                  </span>
                  <span>{count} {t("syllabus.questions")}</span>
                  <span className="rounded-full bg-surface-muted px-2 py-0.5 tabular-nums">
                    +{mock.markedPerCorrect} / −{mock.negativePerWrong}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-border pt-3">
                  <span className="text-xs font-semibold capitalize text-foreground-muted">
                    {mock.type.replaceAll("_", " ").toLowerCase()}
                  </span>
                  <span className="inline-flex items-center gap-1 text-sm font-bold text-brand">
                    {t("mocks.start")}
                    <IconArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}