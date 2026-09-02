import { setRequestLocale, getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { IconRefresh, IconArrowRight } from "@/components/icons";

const stateTone: Record<string, "tint-amber" | "tint-mint" | "tint-sky" | "tint-rose"> = {
  NEW: "tint-sky",
  LEARNING: "tint-amber",
  GRADUATED: "tint-mint",
  LAPSED: "tint-rose",
};

export default async function RevisionPage({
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

  const due = await prisma.revisionItem.findMany({
    where: { userId: user.id, dueAt: { lte: new Date() } },
    include: {
      concept: {
        select: { slug: true, name: true, nameTe: true, topic: { select: { slug: true, name: true, nameTe: true } } },
      },
    },
    orderBy: { dueAt: "asc" },
    take: 60,
  });

  const upcoming = await prisma.revisionItem.count({
    where: { userId: user.id, dueAt: { gt: new Date() } },
  });

  return (
    <div className="space-y-8">
      <Breadcrumbs items={[{ label: t("revision.title") }]} />

      <div className="surface relative overflow-hidden p-6 sm:p-8">
        <div className="glow-indigo absolute -right-14 -top-14 h-56 w-56" />
        <div className="relative flex flex-wrap items-center gap-6">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand text-white shadow-md">
            <IconRefresh className="h-7 w-7" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              {t("revision.title")}
            </h1>
            <p className="mt-1.5 text-sm font-medium text-foreground-secondary">{t("revision.dueToday")}</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge tone={due.length > 0 ? "brand" : "success"} className="px-3 py-1.5">
              {due.length} {t("revision.dueToday")}
            </Badge>
          </div>
        </div>
      </div>

      {due.length === 0 ? (
        <EmptyState title={t("revision.nothingDue")} icon={<IconRefresh className="h-5 w-5" />} />
      ) : (
        <div className="space-y-3">
          {due.map((item) => {
            const tone = stateTone[item.state] ?? "tint-sky";
            if (!item.concept) return null;
            const name = locale === "te" && item.concept.nameTe ? item.concept.nameTe : item.concept.name;
            const topicName =
              locale === "te" && item.concept.topic?.nameTe ? item.concept.topic.nameTe : item.concept.topic?.name;
            return (
              <Link
                key={item.id}
                href={`/learn/general-studies/${item.concept.topic?.slug ?? "indian-polity"}/${item.concept.slug}`}
                className="surface surface-interactive group flex items-center gap-4 p-4"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] bg-brand-soft">
                  <IconRefresh className="h-4.5 w-4.5 text-brand-active" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-semibold text-foreground">{name}</div>
                  <div className="text-xs font-medium text-foreground-muted">
                    {topicName} · {t("appPages.day")}: {item.intervalDays}
                  </div>
                </div>
                <Badge tone={tone} dot>{item.state.toLowerCase()}</Badge>
                <IconArrowRight className="h-4 w-4 text-foreground-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand" />
              </Link>
            );
          })}
        </div>
      )}

      {upcoming > 0 && (
        <p className="text-center text-sm font-medium text-foreground-muted">
          {upcoming} more scheduled later
        </p>
      )}
    </div>
  );
}