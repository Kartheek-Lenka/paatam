import { setRequestLocale, getTranslations } from "next-intl/server";
import Link from "next/link";
import { getExams } from "@/lib/queries/exams";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { EmptyState } from "@/components/ui/empty-state";
import {
  IconArrowRight,
  IconShield,
  IconTarget,
  IconList,
  IconBookOpen,
  IconLayers,
} from "@/components/icons";
import { cn } from "@/lib/utils";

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
    <div className="space-y-8">
      <Breadcrumbs items={[{ label: t("exams.title") }]} />

      <div className="surface relative overflow-hidden p-6 sm:p-8">
        <div className="glow-indigo absolute -right-16 -top-16 h-64 w-64" />
        <div className="glow-sky absolute -bottom-24 left-1/4 h-56 w-56 opacity-60" />
        <div className="relative flex flex-wrap items-center gap-6">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand text-white shadow-md">
            <IconTarget className="h-7 w-7" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              {t("exams.heroTitle")}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm font-medium leading-relaxed text-foreground-secondary">
              {t("exams.heroBody")}
            </p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold text-foreground-muted">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-3 py-1">
                <IconShield className="h-3.5 w-3.5 text-brand" />
                {exams.length} {t("exams.verifiedCount")}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-3 py-1">
                <IconList className="h-3.5 w-3.5 text-info" />
                {exams.reduce((n, e) => n + e._count.questions, 0)} {t("exams.qCount")}
              </span>
            </div>
          </div>
        </div>

        <div className="relative mt-6 flex flex-wrap gap-2">
          {scopeTabs.map((tab) => {
            const active = (scope || "") === tab.key;
            return (
              <Link key={tab.key} href={`/exams${tab.key ? `?scope=${tab.key}` : ""}`}>
                <Badge
                  tone={active ? "brand" : "neutral"}
                  className={cn("px-3 py-1.5", active && "ring-1 ring-inset ring-brand")}
                >
                  {t(tab.label)}
                </Badge>
              </Link>
            );
          })}
        </div>
      </div>

      {exams.length === 0 ? (
        <EmptyState title={t("exams.noExams")} body={t("common.notAvailable")} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {exams.map((exam) => {
            const name = locale === "te" && exam.nameTe ? exam.nameTe : exam.name;
            const body =
              locale === "te" && exam.conductingBodyTe ? exam.conductingBodyTe : exam.conductingBody;
            return (
              <Link
                key={exam.id}
                href={`/exams/${exam.slug}`}
                className="surface surface-interactive group flex flex-col gap-4 p-5"
              >
                <div className="flex items-center justify-between">
                  <Badge tone="tint-indigo">{exam.family.name}</Badge>
                  <IconBookOpen className="h-5 w-5 text-brand transition-transform group-hover:-rotate-6" />
                </div>
                <div>
                  <h2 className="font-display text-[1.08rem] font-extrabold leading-snug text-foreground">
                    {name}
                  </h2>
                  {body && (
                    <p className="mt-1.5 line-clamp-2 text-sm font-medium leading-relaxed text-foreground-secondary">
                      {body}
                    </p>
                  )}
                </div>
                <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-foreground-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <IconLayers className="h-3.5 w-3.5 text-info" />
                    {exam._count.papers} {t("exams.stages")}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <IconList className="h-3.5 w-3.5 text-brand" />
                    {exam._count.questions} {t("syllabus.questions")}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-border pt-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground-muted">
                    <IconShield
                      className={cn("h-3.5 w-3.5", exam.lastVerifiedAt ? "text-success" : "text-warning")}
                    />
                    {exam.lastVerifiedAt
                      ? `${t("exams.lastVerified")} ${exam.lastVerifiedAt.toLocaleDateString()}`
                      : t("exams.notVerified")}
                  </span>
                  <span className="inline-flex items-center gap-1 text-sm font-bold text-brand">
                    {t("common.view")}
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