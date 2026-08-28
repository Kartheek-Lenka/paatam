import { setRequestLocale, getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { SourceBadge } from "@/components/source-badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";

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
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: t("currentAffairs.title") }]} />
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          {t("currentAffairs.title")}
        </h1>
        <Badge tone="warning">{t("currentAffairs.manualCuration")}</Badge>
      </div>
      <p className="text-sm text-muted-foreground">{t("currentAffairs.notice")}</p>

      {issues.length === 0 ? (
        <EmptyState title={t("currentAffairs.noneYet")} body={t("common.notAvailable")} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {issues.map((c) => (
            <Card key={c.id}>
              <CardContent className="p-5">
                <div className="flex items-center gap-2">
                  <Badge tone="neutral">{c.category}</Badge>
                  {c.date && <span className="text-xs text-muted-foreground">{c.date.toISOString().slice(0, 10)}</span>}
                </div>
                <h2 className="mt-2 text-base font-semibold text-foreground">{c.headline}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{c.event}</p>
                <SourceBadge meta={{ label: "Review Pending", verifiedAt: c.updatedAt, official: false }} />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
