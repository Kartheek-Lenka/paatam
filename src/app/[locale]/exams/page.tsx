import { setRequestLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { getExams } from "@/lib/queries/exams";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { IconArrowRight, IconShield } from "@/components/icons";

const scopeTabs = [
  { key: "", label: "exams.all" },
  { key: "central", label: "exams.central" },
  { key: "andhra-pradesh", label: "nav.andhraPradesh" },
  { key: "telangana", label: "nav.telangana" },
  { key: "other", label: "nav.otherStates" },
];

export default async function ExamsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ scope?: string }>;
}) {
  const { locale } = await params;
  const { scope } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations();
  const exams = await getExams(scope || undefined);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          {t("exams.title")}
        </h1>
      </div>

      <div className="flex flex-wrap gap-2">
        {scopeTabs.map((tab) => {
          const active = (scope || "") === tab.key;
          return (
            <Link key={tab.key} href={`/exams${tab.key ? `?scope=${tab.key}` : ""}`}>
              <Button size="sm" variant={active ? "primary" : "outline"}>
                {t(tab.label)}
              </Button>
            </Link>
          );
        })}
      </div>

      {exams.length === 0 ? (
        <EmptyState title={t("exams.noExams")} body={t("common.notAvailable")} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {exams.map((exam) => {
            const name = locale === "te" && exam.nameTe ? exam.nameTe : exam.name;
            const body = locale === "te" && exam.conductingBodyTe ? exam.conductingBodyTe : exam.conductingBody;
            return (
              <Card key={exam.id} className="flex flex-col">
                <CardContent className="flex flex-1 flex-col p-5">
                  <div className="flex items-center gap-2">
                    <Badge tone="neutral">{exam.family.name}</Badge>
                  </div>
                  <Link href={`/exams/${exam.slug}`}>
                    <h2 className="mt-2 text-lg font-semibold text-foreground hover:text-primary">
                      {name}
                    </h2>
                  </Link>
                  <p className="mt-1 text-sm text-muted-foreground">{body}</p>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span>{exam._count.papers} {t("exams.stages")}</span>
                    <span>{exam._count.questions} {t("syllabus.questions")}</span>
                  </div>
                  <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                    <IconShield className="h-3.5 w-3.5" />
                    {exam.lastVerifiedAt
                      ? `${t("exams.lastVerified")} ${exam.lastVerifiedAt.toLocaleDateString()}`
                      : t("exams.notVerified")}
                  </div>
                  <Link href={`/exams/${exam.slug}`} className="mt-auto pt-4">
                    <Button size="sm" variant="outline" className="w-full">
                      {t("common.view")} <IconArrowRight className="h-4 w-4" />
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
