import { setRequestLocale, getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { IconWarning, IconArrowRight, IconRefresh } from "@/components/icons";
import { cn } from "@/lib/utils";

export default async function MistakesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const user = await requireUser();
  if (!user) {
    redirect({ href: "/auth/login", locale });
    return null;
  }

  const mistakes = await prisma.mistake.findMany({
    where: { userId: user.id },
    include: {
      question: {
        include: {
          options: true,
          topic: { select: { slug: true, name: true, nameTe: true } },
          exam: { select: { slug: true, name: true, nameTe: true } },
        },
      },
    },
    orderBy: { count: "desc" },
    take: 20,
  });

  const open = mistakes.filter((m) => !m.resolved);
  const total = mistakes.length;

  return (
    <div className="space-y-8">
      <Breadcrumbs items={[{ label: t("mistakes.title") }]} />

      <div className="surface relative overflow-hidden p-6 sm:p-8">
        <div className="glow-mint absolute -right-14 -top-14 h-56 w-56 opacity-70" />
        <div className="relative flex flex-wrap items-center gap-6">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-error text-white shadow-md">
            <IconWarning className="h-7 w-7" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              {t("mistakes.title")}
            </h1>
            <p className="mt-1.5 text-sm font-medium text-foreground-secondary">
              {t("mistakes.count")}: {total} · {t("appPages.pending")}: {open.length}
            </p>
          </div>
        </div>
        {total > 0 && (
          <div className="relative mt-4 h-1.5 w-full overflow-hidden rounded-full bg-surface-muted">
            <div
              className="h-full rounded-full bg-gradient-to-r from-error to-warning"
              style={{ width: `${(open.length / total) * 100}%` }}
            />
          </div>
        )}
      </div>

      {mistakes.length === 0 ? (
        <EmptyState title={t("mistakes.noMistakes")} icon={<IconWarning className="h-5 w-5" />} />
      ) : (
        <div className="space-y-3">
          {mistakes.map((m) => (
            <article
              key={m.id}
              className={cn("surface flex flex-col gap-3 p-4 sm:flex-row sm:items-center", !m.resolved && "border-l-2 border-l-error")}
            >
              <div className="min-w-0 flex-1">
                <p className="font-semibold leading-snug text-foreground">
                  {m.question?.question ?? m.category}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-foreground-muted">
                  <span>{m.count}× {t("mistakes.count")}</span>
                  {m.question?.topic && (
                    <Link href={`/learn/${m.question.topic.slug}/${m.question.topic.slug}/${m.question.topic.slug}`} className="text-brand hover:underline">
                      {locale === "te" && m.question.topic.nameTe ? m.question.topic.nameTe : m.question.topic.name}
                    </Link>
                  )}
                  {m.question?.exam && (
                    <span>
                      {locale === "te" && m.question.exam.nameTe ? m.question.exam.nameTe : m.question.exam.name}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <Badge tone={m.resolved ? "success" : "warning"} dot>
                  {m.resolved ? t("appPages.completed") : t("appPages.pending")}
                </Badge>
                {m.question && !m.resolved && (
                  <Link
                    href={`/practice?concept=${m.question.topic?.slug ?? ""}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-brand hover:underline"
                  >
                    <IconRefresh className="h-3.5 w-3.5" />
                    {t("mistakes.practiceAgain")}
                    <IconArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}