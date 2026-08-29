import { setRequestLocale, getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { IconArrowRight, IconTarget, IconClock, IconBookmark } from "@/components/icons";
import { getPrimaryExam } from "@/lib/queries/home";

async function greeting(t: Awaited<ReturnType<typeof getTranslations>>) {
  const hour = new Date().getUTCHours() + 5.5; // IST approx
  if (hour < 12) return t("home.greetingMorning");
  if (hour < 17) return t("home.greetingAfternoon");
  return t("home.greetingEvening");
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const session = await requireUser();
  if (!session) redirect({ href: "/auth/login", locale });
  const [exam, exams, concepts] = await Promise.all([
    getPrimaryExam(),
    prisma.exam.findMany({ where: { isActive: true }, orderBy: { displayOrder: "asc" } }),
    prisma.concept.findMany({
      where: { status: "VERIFIED" },
      include: { topic: { select: { slug: true, name: true, nameTe: true } }, subject: { select: { slug: true, name: true, nameTe: true } }, _count: { select: { questions: true } } },
      orderBy: { updatedAt: "desc" },
      take: 5,
    }),
  ]);

  const primary = exam ?? exams[0];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          {await greeting(t)}
          {session?.name ? `, ${session.name.split(" ")[0]}` : ""}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("welcome.tagline")}</p>
      </div>

      {primary && (
        <Card>
          <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
            <div className="flex items-center gap-3">
              <IconTarget className="h-6 w-6 text-primary" />
              <div>
                <div className="text-xs uppercase tracking-wide text-muted-foreground">
                  {t("home.selectedExam")}
                </div>
                <div className="text-lg font-semibold text-foreground">
                  {locale === "te" && primary.nameTe ? primary.nameTe : primary.name}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge tone="neutral">
                  {primary.lastVerifiedAt
                    ? t("exams.lastVerified")
                    : t("exams.notVerified")}
              </Badge>
              <Link href={`/syllabus/${primary.slug}`}>
                <Button size="sm" variant="outline">
                  {t("syllabus.title")}
                  <IconArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}

      <section>
        <h2 className="mb-3 text-base font-semibold text-foreground">
          {t("home.continueLearning")}
        </h2>
        {concepts.length === 0 ? (
          <EmptyState title={t("learn.conceptNotFound")} body={t("common.notAvailable")} />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {concepts.map((c) => {
              const name = locale === "te" && c.nameTe ? c.nameTe : c.name;
              const total = c._count.questions;
              const href = `/learn/${c.subject?.slug ?? "general-studies"}/${c.topic?.slug ?? "indian-polity"}/${c.slug}`;
              return (
                <Card key={c.id}>
                  <CardContent className="p-5">
                    <div className="text-xs text-muted-foreground">
                      {locale === "te" && c.topic?.nameTe ? c.topic.nameTe : c.topic?.name}
                    </div>
                    <Link href={href} className="mt-1 block text-base font-semibold text-foreground hover:text-primary">
                      {name}
                    </Link>
                    <div className="mt-3 flex items-center gap-3">
                      <ProgressBar value={0} className="flex-1" />
                      <span className="text-xs text-muted-foreground">
                        {total === 0 ? "—" : `${total} ${t("syllabus.questions")}`}
                      </span>
                    </div>
                    <Link href={href} className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                      {t("common.open")} <IconArrowRight className="h-4 w-4" />
                    </Link>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>{t("home.revisionDue")}</CardTitle>
            <IconClock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {session ? (
              <EmptyState title={t("home.noRevisionDue")} className="py-8" />
            ) : (
              <EmptyState title={t("home.noRevisionDue")} className="py-8" />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>{t("revision.bookmarks")}</CardTitle>
            <IconBookmark className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <EmptyState title={t("revision.bookmarks")} className="py-8" />
          </CardContent>
        </Card>
      </div>

      <Card className="border-primary/20 bg-primary/[0.03]">
        <CardHeader>
          <CardTitle>{t("home.nextRecommendedStep")}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            {locale === "te" ? "ప్రాథమిక హక్కులపై భావన టెస్ట్ చేయండి." : "Take the Fundamental Rights concept test to gauge your grasp."}
          </p>
          <Link href="/mocks/fundamental-rights-concept-test">
            <Button size="sm">{t("mocks.start")} <IconArrowRight className="h-4 w-4" /></Button>
          </Link>
        </CardContent>
      </Card>

      {!session && (
        <Card>
          <CardContent className="flex flex-wrap items-center justify-between gap-3 p-5">
            <div className="text-sm text-muted-foreground">
              {t("auth.signIn")} — {t("auth.signUp")}
            </div>
            <div className="flex gap-2">
              <Link href="/auth/login">
                <Button size="sm" variant="outline">{t("auth.signIn")}</Button>
              </Link>
              <Link href="/auth/signup">
                <Button size="sm">{t("auth.signUp")}</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
