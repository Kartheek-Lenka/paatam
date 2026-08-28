import { setRequestLocale, getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";

export default async function RevisionPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const user = await requireUser();
  if (!user) redirect(`/${locale}/auth/login`);

  const due = await prisma.revisionItem.findMany({
    where: { userId: user.id, dueAt: { lte: new Date() } },
    include: { concept: { select: { slug: true, name: true, nameTe: true } } },
    orderBy: { dueAt: "asc" },
  });

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: t("revision.title") }]} />
      <h1 className="text-2xl font-bold tracking-tight text-foreground">{t("revision.title")}</h1>

      {due.length === 0 ? (
        <EmptyState title={t("revision.nothingDue")} />
      ) : (
        <div className="space-y-3">
          {due.map((item) => (
            item.concept ? (
              <Card key={item.id}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between gap-3">
                    <Link href={`/learn/general-studies/indian-polity/${item.concept.slug}`} className="font-medium text-foreground hover:text-primary">
                      {locale === "te" && item.concept.nameTe ? item.concept.nameTe : item.concept.name}
                    </Link>
                    <Badge tone="secondary">{item.state}</Badge>
                  </div>
                </CardContent>
              </Card>
            ) : null
          ))}
        </div>
      )}
    </div>
  );
}
