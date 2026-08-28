import { prisma } from "@/lib/prisma";
import { unstable_cache } from "next/cache";
import type { PracticeMode } from "@/generated/prisma";

type QuestionInclude = {
  options: { orderBy: { index: "asc" } };
  explanation: boolean;
  subject?: { select: { slug: true; name: true; nameTe: true } };
  topic?: { select: { slug: true; name: true; nameTe: true } };
  concept?: { select: { slug: true; name: true; nameTe: true } };
  exam?: { select: { slug: true; name: true; nameTe: true } };
};

const baseInclude = {
  options: { orderBy: { index: "asc" as const } },
  explanation: true,
  subject: { select: { slug: true, name: true, nameTe: true } },
  topic: { select: { slug: true, name: true, nameTe: true } },
  concept: { select: { slug: true, name: true, nameTe: true } },
  exam: { select: { slug: true, name: true, nameTe: true } },
} satisfies QuestionInclude;

export const getQuestionsForPractice = unstable_cache(
  async (params: {
    mode?: PracticeMode;
    topicId?: string;
    subjectId?: string;
    conceptId?: string;
    examId?: string;
    limit?: number;
  }) => {
    const { mode, limit = 10 } = params;
    const where: Record<string, unknown> = { status: "VERIFIED" };

    if (mode === "PYQ") where.type = "REAL_PYQ";
    if (mode === "QUICK" || mode === "REVISION") {
      // mixed verified content
    }
    if (params.conceptId) where.conceptId = params.conceptId;
    if (params.topicId) where.topicId = params.topicId;
    if (params.subjectId) where.subjectId = params.subjectId;
    if (params.examId) where.examId = params.examId;

    return prisma.question.findMany({
      where,
      include: baseInclude,
      take: limit,
      orderBy: { createdAt: "asc" },
    });
  },
  [],
  { revalidate: 60 }
);

export const getMockTests = async (type?: string) => {
  return prisma.mockTest.findMany({
    where: { isActive: true, ...(type && type !== "full" ? { type: type.toUpperCase() as never } : {}) },
    include: {
      exam: { select: { name: true, slug: true } },
      versions: {
        where: { isCurrent: true },
        include: { _count: { select: { questions: true } } },
      },
    },
    orderBy: { createdAt: "desc" },
  });
};

export const getMockTestBySlug = async (slug: string) => {
  return prisma.mockTest.findUnique({
    where: { slug },
    include: {
      exam: true,
      paper: true,
      versions: {
        where: { isCurrent: true },
        include: {
          questions: {
            include: {
              question: {
                include: {
                  options: { orderBy: { index: "asc" } },
                  explanation: true,
                },
              },
            },
            orderBy: { displayOrder: "asc" },
          },
        },
      },
    },
  });
};

export async function scoreAttempt(
  answers: { questionId: string; selectedIndex: number | null; wasMarked?: boolean }[],
  questions: { id: string; correctAnswerIndex: number | null }[],
  markedPerCorrect: number,
  negativePerWrong: number
) {
  const byId = new Map(questions.map((q) => [q.id, q]));
  let score = 0;
  let correct = 0;
  let wrong = 0;
  let skipped = 0;
  let attempted = 0;

  for (const a of answers) {
    const q = byId.get(a.questionId);
    if (!q) continue;
    if (a.selectedIndex == null || q.correctAnswerIndex == null) {
      skipped++;
      continue;
    }
    attempted++;
    if (a.selectedIndex === q.correctAnswerIndex) {
      correct++;
      score += markedPerCorrect;
    } else {
      wrong++;
      score -= negativePerWrong;
    }
  }

  const maxScore = questions.length * markedPerCorrect;
  return {
    score: Math.max(0, Math.round(score * 100) / 100),
    maxScore,
    correct,
    wrong,
    skipped,
    attempted,
    accuracy: attempted > 0 ? (correct / attempted) * 100 : 0,
  };
}
