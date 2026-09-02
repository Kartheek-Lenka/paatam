import { setRequestLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { SyllabusTree, type TreeData } from "@/components/syllabus-tree";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { IconBookmark, IconList, IconArrowRight } from "@/components/icons";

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

  const subjectCount = new Set(tree.filter((n) => n.nodeType === "SUBJECT").map((n) => n.id)).size;
  const topicCount = nodes.filter((n) => n.nodeType === "TOPIC").length;

  return (
    <div className="space-y-8">
      <Breadcrumbs
        items={[
          { label: t("exams.title"), href: "/exams" },
          { label: examName, href: `/exams/${exam.slug}` },
          { label: t("syllabus.title") },
        ]}
      />

      <div className="surface relative overflow-hidden p-6 sm:p-8">
        <div className="glow-indigo absolute -right-14 -top-14 h-56 w-56" />
        <div className="relative flex flex-wrap items-center gap-6">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand text-white shadow-md">
            <IconBookmark className="h-7 w-7" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">{examName}</h1>
              <Badge tone="tint-indigo">{t("syllabus.title")}</Badge>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-xs font-bold text-foreground-muted">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-3 py-1">
                <IconBookmark className="h-3.5 w-3.5 text-brand" />
                {subjectCount} {t("exams.subjects")}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-3 py-1">
                <IconList className="h-3.5 w-3.5 text-info" />
                {topicCount} {t("materials.topics")}
              </span>
            </div>
          </div>
          <Link
            href={`/practice?exam=${exam.slug}`}
            className="relative inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-4 py-2 text-sm font-bold text-brand-active hover:bg-brand-soft/70"
          >
            {t("exams.practice")}
            <IconArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {tree.length === 0 ? (
        <EmptyState title={t("syllabus.noVerifiedSyllabus")} body={t("common.notAvailable")} />
      ) : (
        <div className="surface p-3 sm:p-4">
          <SyllabusTree nodes={tree} locale={locale} />
        </div>
      )}
    </div>
  );
}