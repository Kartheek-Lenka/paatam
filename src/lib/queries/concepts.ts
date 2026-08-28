import { prisma } from "@/lib/prisma";
import { cache } from "react";

export const getSubjects = cache(async () => {
  return prisma.subject.findMany({
    include: {
      topics: {
        include: { concepts: { include: { _count: { select: { questions: true } } } } },
        orderBy: { displayOrder: "asc" },
      },
    },
    orderBy: { displayOrder: "asc" },
  });
});

export type ConceptDetail = NonNullable<
  Awaited<ReturnType<typeof getConceptBySlug>>
>;

export const getConceptBySlug = cache(async (slug: string) => {
  const concept = await prisma.concept.findUnique({
    where: { slug },
    include: {
      subject: true,
      topic: true,
      subtopic: true,
      relations: {
        include: { toConcept: { select: { slug: true, name: true, nameTe: true } } },
      },
      relatedFrom: {
        include: { fromConcept: { select: { slug: true, name: true, nameTe: true } } },
      },
      questions: {
        where: { status: "VERIFIED" },
        include: {
          options: { orderBy: { index: "asc" } },
          explanation: true,
        },
        take: 10,
        orderBy: { createdAt: "desc" },
      },
      mastery: true,
    },
  });
  return concept;
});

export const getRelatedTextbook = cache(async (subjectId?: string | null) => {
  if (!subjectId) return null;
  const book = await prisma.book.findFirst({
    where: { OR: [{ subject: "Political Science" }, { subject: "Polity" }] },
    include: { chapters: { orderBy: { order: "asc" }, take: 5 } },
  });
  return book;
});
