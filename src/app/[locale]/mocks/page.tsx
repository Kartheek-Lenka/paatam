import { setRequestLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { getMockTests } from "@/lib/queries/questions";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { IconClock, IconArrowRight } from "@/components/icons";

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

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: t("mocks.title") }]} />
      <h1 className="text-2xl font-bold tracking-tight text-foreground">
        {t("mocks.title")}
      </h1>

      {visible.length === 0 ? (
        <EmptyState title={t("mocks.noneYet")} body={t("common.notAvailable")} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {visible.map((mock) => {
            const version = mock.versions[0];
            const count = version?._count.questions ?? 0;
            return (
              <Card key={mock.id}>
                <CardContent className="p-5">
                  <div className="flex items-center gap-2">
                    <Badge tone="secondary">{mock.title.split("—")[0].trim() || mock.type.replaceAll("_", " ")}</Badge>
                    {mock.exam && <Badge tone="neutral">{mock.exam.name}</Badge>}
                  </div>
                  <Link href={`/mocks/${mock.slug}`}>
                    <h2 className="mt-2 text-lg font-semibold text-foreground hover:text-primary">
                      {mock.title}
                    </h2>
                  </Link>
                  <p className="mt-1 text-sm text-muted-foreground">{mock.description}</p>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <IconClock className="h-3.5 w-3.5" /> {mock.durationMinutes ?? "—"} {t("mocks.duration")}
                    </span>
                    <span>{count} {t("syllabus.questions")}</span>
                    <span>+{mock.markedPerCorrect} / −{mock.negativePerWrong}</span>
                  </div>
                  <Link href={`/mocks/${mock.slug}`} className="mt-4 block">
                    <Button size="sm" className="w-full">
                      {t("mocks.start")} <IconArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
