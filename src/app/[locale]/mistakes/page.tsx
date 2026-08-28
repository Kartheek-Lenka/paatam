import { setRequestLocale, getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";

export default async function MistakesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const user = await requireUser();
  if (!user) redirect(`/${locale}/auth/login`);

  const mistakes = await prisma.mistake.findMany({
    where: { userId: user.id },
    include: {
      question: {
        include: { options: true, topic: { select: { slug: true, name: true, nameTe: true } } },
      },
    },
    orderBy: { updatedAt: "desc" },
    take: 20,
  });

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: t("mistakes.title") }]} />
      <h1 className="text-2xl font-bold tracking-tight text-foreground">{t("mistakes.title")}</h1>

      {mistakes.length === 0 ? (
        <EmptyState title={t("mistakes.noMistakes")} />
      ) : (
        <div className="space-y-3">
          {mistakes.map((m) => (
            <Card key={m.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-foreground">{m.question?.question ?? m.category}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {m.count}× {t("mistakes.count")} · {m.question?.topic ? t("mistakes.conceptMistake") : m.category}
                    </p>
                  </div>
                  <Badge tone={m.resolved ? "success" : "warning"}>
                    {m.resolved ? "Resolved" : "Pending"}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
