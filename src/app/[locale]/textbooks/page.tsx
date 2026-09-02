import { setRequestLocale, getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { IconBook, IconArrowRight, IconBookOpen, IconLink } from "@/components/icons";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function TextbooksPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const books = await prisma.book.findMany({
    include: { chapters: { orderBy: { order: "asc" } } },
    orderBy: { title: "asc" },
  });

  return (
    <div className="space-y-8">
      <Breadcrumbs items={[{ label: t("textbooks.title") }]} />

      <div className="surface relative overflow-hidden p-6 sm:p-8">
        <div className="glow-indigo absolute -right-14 -top-14 h-56 w-56" />
        <div className="glow-sky absolute -bottom-20 left-1/4 h-52 w-52 opacity-60" />
        <div className="relative flex flex-wrap items-center gap-6">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand text-white shadow-md">
            <IconBook className="h-7 w-7" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              {t("textbooks.title")}
            </h1>
            <p className="mt-1.5 text-sm font-medium text-foreground-secondary">
              {t("side.materials") ?? t("materials.heroBody")}
            </p>
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-3 py-1 text-xs font-bold text-foreground-muted">
              <IconBookOpen className="h-3.5 w-3.5 text-brand" />
              {books.length} {t("textbooks.category")}
            </div>
          </div>
        </div>
      </div>

      {books.length === 0 ? (
        <EmptyState title={t("textbooks.noneYet")} body={t("common.notAvailable")} icon={<IconBook className="h-5 w-5" />} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {books.map((book) => (
            <article key={book.id} className="surface surface-interactive group flex flex-col gap-4 p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] tint-indigo">
                  <IconBook className="h-6 w-6 text-brand-active" />
                </div>
                {book.category && <Badge tone="tint-sky">{book.category}</Badge>}
              </div>
              <div>
                <h2 className="font-display text-[1.05rem] font-extrabold leading-snug text-foreground">{book.title}</h2>
                {book.description && (
                  <p className="mt-1.5 line-clamp-2 text-sm font-medium leading-relaxed text-foreground-secondary">{book.description}</p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-foreground-muted">
                {book.author && <span>{book.author}</span>}
                {book.publisher && <span>· {book.publisher}</span>}
                {book.subject && <span>· {book.subject}</span>}
                {book.classLevel && <span>· {book.classLevel}</span>}
              </div>
              <div className="mt-auto flex items-center justify-between border-t border-border pt-3">
                <span className="text-xs font-semibold text-foreground-muted">
                  {book.chapters.length} {t("appPages.chapter")}s
                </span>
                {book.readerUrl ? (
                  <a
                    href={book.readerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm font-bold text-brand hover:underline"
                  >
                    {t("textbooks.reader")}
                    <IconLink className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <Link
                    href={`/textbooks/${book.slug}`}
                    className="inline-flex items-center gap-1 text-sm font-bold text-brand group-hover:underline"
                  >
                    {t("materials.startReading")}
                    <IconArrowRight className={cn("h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5")} />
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