import { prisma } from "@/lib/prisma";
import { cache } from "react";

export const getExamFamilies = cache(async () => {
  return prisma.examFamily.findMany({
    where: { isActive: true },
    include: {
      exams: {
        where: { isActive: true },
        include: { stages: { orderBy: { displayOrder: "asc" } } },
        orderBy: { displayOrder: "asc" },
      },
    },
    orderBy: { displayOrder: "asc" },
  });
});

export const getExams = cache(async (scope?: string) => {
  const scopeToCategory: Record<string, string> = {
    central: "CENTRAL",
    "andhra-pradesh": "STATE",
    telangana: "STATE",
    other: "OTHER",
  };
  const category = scope ? scopeToCategory[scope] : undefined;
  return prisma.exam.findMany({
    where: { isActive: true, ...(category ? { family: { category } } : {}) },
    include: {
      family: { select: { name: true, slug: true, category: true } },
      stages: { orderBy: { displayOrder: "asc" } },
      _count: { select: { papers: true, questions: true, mocks: true } },
    },
    orderBy: [{ family: { displayOrder: "asc" } }, { displayOrder: "asc" }],
  });
});

export const getExamBySlug = cache(async (slug: string) => {
  return prisma.exam.findUnique({
    where: { slug },
    include: {
      family: true,
      stages: { orderBy: { displayOrder: "asc" }, include: { papers: true } },
      patterns: { include: { versions: { orderBy: { createdAt: "desc" } } } },
      sources: true,
      _count: { select: { papers: true, questions: true, mocks: true } },
    },
  });
});

export const getExamSyllabus = cache(async (examId: string) => {
  return prisma.syllabus.findFirst({
    where: { examId, isActive: true },
    include: {
      versions: {
        where: { isCurrent: true },
        include: {
          nodes: {
            include: {
              subject: { select: { slug: true, name: true, nameTe: true } },
              topic: { select: { slug: true, name: true, nameTe: true } },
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
            orderBy: { order: "asc" },
          },
        },
      },
    },
  });
});
