import { setRequestLocale, getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { SourceBadge } from "@/components/source-badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { IconNewspaper, IconCalendarDays, IconFlame, IconShield } from "@/components/icons";

const toneByCategory: Record<string, string> = {
  politics: "tint-indigo",
  economy: "tint-mint",
  international: "tint-sky",
  science: "tint-amber",
  sports: "tint-rose",
};

export default async function CurrentAffairsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const issues = await prisma.currentAffair.findMany({
    where: { status: "UNVERIFIED", isPublished: false },
    orderBy: { date: "desc" },
    take: 50,
  });

  return (
    <div className="space-y-8">
      <Breadcrumbs items={[{ label: t("currentAffairs.title") }]} />

      <div className="surface relative overflow-hidden p-6 sm:p-8">
        <div className="glow-indigo absolute -left-16 -top-16 h-64 w-64" />
        <div className="glow-sky absolute -bottom-24 right-1/4 h-56 w-56 opacity-50" />
        <div className="relative flex flex-wrap items-center gap-6">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand text-white shadow-md">
            <IconNewspaper className="h-7 w-7" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                {t("currentAffairs.title")}
              </h1>
              <Badge tone="warning" dot>{t("currentAffairs.manualCuration")}</Badge>
            </div>
            <p className="mt-1.5 max-w-2xl text-sm font-medium leading-relaxed text-foreground-secondary">
              {t("currentAffairs.notice")}
            </p>
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-3 py-1 text-xs font-bold text-foreground-muted">
              <IconFlame className="h-3.5 w-3.5 text-warning" />
              {issues.length} {t("currentAffairs.category")}
            </div>
          </div>
        </div>
      </div>

      {issues.length === 0 ? (
        <EmptyState title={t("currentAffairs.noneYet")} body={t("common.notAvailable")} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {issues.map((c) => {
            const tone = toneByCategory[c.category] ?? "tint-sky";
            return (
              <article
                key={c.id}
                className="surface surface-interactive group flex flex-col gap-3.5 p-5"
              >
                <div className="flex items-center justify-between">
                  <Badge tone={tone as "tint-sky"}>{c.category}</Badge>
                  {c.date && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold tabular-nums text-foreground-muted">
                      <IconCalendarDays className="h-3.5 w-3.5" />
                      {c.date.toLocaleDateString(locale === "te" ? "te-IN" : "en-IN")}
                    </span>
                  )}
                </div>
                <div>
                  <h2 className="font-display text-[1.02rem] font-extrabold leading-snug text-foreground">
                    {c.headline}
                  </h2>
                  {c.event && (
                    <p className="mt-1.5 line-clamp-3 text-sm font-medium leading-relaxed text-foreground-secondary">
                      {c.event}
                    </p>
                  )}
                </div>
                <div className="mt-auto flex items-center justify-between pt-1">
                  <SourceBadge
                    meta={{ label: "Review Pending", verifiedAt: c.updatedAt, official: false }}
                  />
                  <IconShield className="h-4 w-4 text-warning/80" />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}