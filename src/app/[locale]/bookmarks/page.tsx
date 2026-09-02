import { setRequestLocale, getTranslations } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { IconBookmark, IconArrowRight, IconBookOpen, IconLayers } from "@/components/icons";

export default async function BookmarksPage({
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

  const bookmarks = await prisma.bookmark.findMany({
    where: { userId: user.id },
    include: {
      concept: {
        select: {
          slug: true, name: true, nameTe: true, oneLiner: true, oneLinerTe: true,
          topic: { select: { slug: true, name: true, nameTe: true } },
        },
      },
      chapter: {
        select: { title: true, chapterNo: true, book: { select: { slug: true, title: true, subject: true } } },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 60,
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground">{t("appPages.bookmarks")}</h1>
          <p className="mt-1 text-sm font-medium text-foreground-secondary">{t("appPages.bookmarksBody")}</p>
        </div>
        {bookmarks.length > 0 && (
          <Badge tone="tint-sky" className="px-3 py-1">
            <IconBookmark className="h-3.5 w-3.5" />
            {bookmarks.length}
          </Badge>
        )}
      </div>

      {bookmarks.length === 0 ? (
        <EmptyState title={t("appPages.bookmarksEmpty")} body={t("appPages.bookmarksEmptyBody")} icon={<IconBookmark className="h-5 w-5" />} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {bookmarks.map((b) => {
            if (b.concept) {
              const c = b.concept;
              const name = locale === "te" && c.nameTe ? c.nameTe : c.name;
              const oneLiner = locale === "te" && c.oneLinerTe ? c.oneLinerTe : c.oneLiner;
              const topicName = locale === "te" && c.topic?.nameTe ? c.topic.nameTe : c.topic?.name;
              return (
                <Link
                  key={b.id}
                  href={`/learn/${c.topic?.slug ?? "general-studies"}/${c.topic?.slug ?? "indian-polity"}/${c.slug}`}
                  className="surface surface-interactive group flex flex-col gap-3 p-5"
                >
                  <div className="flex items-center justify-between">
                    <Badge tone="tint-indigo">{c.topic ? topicName : t("appPages.concept")}</Badge>
                    <IconBookOpen className="h-5 w-5 text-brand transition-transform group-hover:-rotate-6" />
                  </div>
                  <div>
                    <h3 className="font-display text-[1.02rem] font-extrabold leading-snug text-foreground">{name}</h3>
                    {oneLiner && <p className="mt-1.5 line-clamp-2 text-sm font-medium leading-relaxed text-foreground-secondary">{oneLiner}</p>}
                  </div>
                  <div className="mt-auto flex items-center justify-between">
                    <span className="text-xs font-semibold text-foreground-muted">{t("appPages.concept")}</span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-brand">
                      {t("materials.startReading")}
                      <IconArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              );
            }
            if (b.chapter) {
              const ch = b.chapter;
              return (
                <Link
                  key={b.id}
                  href={`/textbooks/${ch.book.slug}`}
                  className="surface surface-interactive group flex flex-col gap-3 p-5"
                >
                  <div className="flex items-center justify-between">
                    <Badge tone="tint-sky">{t("appPages.chapter")}</Badge>
                    <IconLayers className="h-5 w-5 text-info transition-transform group-hover:-rotate-6" />
                  </div>
                  <div>
                    <h3 className="font-display text-[1.02rem] font-extrabold leading-snug text-foreground">{ch.title}</h3>
                    <p className="mt-1.5 text-sm font-medium text-foreground-secondary">{ch.book.title}</p>
                  </div>
                  <div className="mt-auto flex items-center justify-between">
                    <span className="text-xs font-semibold text-foreground-muted">{ch.book.subject}</span>
                    <IconArrowRight className="h-4 w-4 text-foreground-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand" />
                  </div>
                </Link>
              );
            }
            return null;
          })}
        </div>
      )}
    </div>
  );
}