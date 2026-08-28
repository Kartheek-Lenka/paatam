import { setRequestLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { SyllabusTree, type TreeData } from "@/components/syllabus-tree";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { EmptyState } from "@/components/ui/empty-state";
import { Card, CardContent } from "@/components/ui/card";

type DbNode = {
  id: string;
  parentId: string | null;
  nodeType: string;
  title: string;
  titleTe: string | null;
  order: number;
  subject: { slug: string } | null;
  topic: { slug: string } | null;
  concept: {
    slug: string;
    name: string;
    nameTe: string | null;
    oneLiner: string | null;
    oneLinerTe: string | null;
    _count: { questions: number };
  } | null;
};

export default async function SyllabusPage({
  params,
}: {
  params: Promise<{ locale: string; examSlug: string }>;
}) {
  const { locale, examSlug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const exam = await prisma.exam.findUnique({ where: { slug: examSlug } });
  if (!exam) notFound();

  const syllabus = await prisma.syllabus.findFirst({
    where: { examId: exam.id, isActive: true },
    include: {
      versions: {
        where: { isCurrent: true },
        include: {
          nodes: {
            orderBy: { order: "asc" },
            include: {
              subject: { select: { slug: true } },
              topic: { select: { slug: true } },
              concept: {
                select: {
                  slug: true,
                  name: true,
                  nameTe: true,
                  oneLiner: true,
                  oneLinerTe: true,
                  _count: { select: { questions: true } },
                },
              },
            },
          },
        },
      },
    },
  });

  const version = syllabus?.versions[0];
  const nodes: DbNode[] = version?.nodes ?? [];

  function buildTree(list: DbNode[], parentId: string | null = null): TreeData[] {
    return list
      .filter((n) => n.parentId === parentId)
      .map((n) => ({
        id: n.id,
        nodeType: n.nodeType,
        title: n.title,
        titleTe: n.titleTe,
        concept: n.concept,
        subject: n.subject,
        topic: n.topic,
        children: buildTree(list, n.id),
      }));
  }

  const tree = buildTree(nodes);
  const examName = locale === "te" && exam.nameTe ? exam.nameTe : exam.name;

  return (
    <div className="space-y-6">
      <Breadcrumbs
        items={[
          { label: t("exams.title"), href: "/exams" },
          { label: examName, href: `/exams/${exam.slug}` },
          { label: t("syllabus.title") },
        ]}
      />

      <h1 className="text-2xl font-bold tracking-tight text-foreground">
        {examName} — {t("syllabus.title")}
      </h1>

      {tree.length === 0 ? (
        <EmptyState title={t("syllabus.noVerifiedSyllabus")} body={t("common.notAvailable")} />
      ) : (
        <Card>
          <CardContent className="p-3 sm:p-4">
            <SyllabusTree nodes={tree} locale={locale} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
