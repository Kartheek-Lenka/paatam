import { setRequestLocale, getTranslations } from "next-intl/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { IconBook } from "@/components/icons";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";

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
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: t("textbooks.title") }]} />
      <h1 className="text-2xl font-bold tracking-tight text-foreground">{t("textbooks.title")}</h1>

      {books.length === 0 ? (
        <EmptyState title={t("textbooks.noneYet")} body={t("common.notAvailable")} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {books.map((book) => (
            <Card key={book.id}>
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 h-10 w-10 shrink-0 rounded-[var(--radius-card)] bg-primary/10 p-2 text-primary">
                    <IconBook className="h-6 w-6" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="font-semibold text-foreground">{book.title}</h2>
                      <Badge tone="neutral">{book.category ?? "Book"}</Badge>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{book.description}</p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      {book.publisher ?? "Publisher"} · {book.author ?? "Author"} · {book.subject ?? "—"}
                      {book.classLevel ? ` · ${book.classLevel}` : ""}
                    </p>
                    {book.readerUrl && (
                      <a
                        href={book.readerUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-block text-sm font-medium text-primary hover:underline"
                      >
                        {t("common.viewOfficialSource")}
                      </a>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
