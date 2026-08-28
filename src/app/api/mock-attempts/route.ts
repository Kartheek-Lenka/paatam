import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const bodySchema = z.object({
  mockVersionId: z.string(),
  answers: z.array(
    z.object({
      questionId: z.string(),
      selectedIndex: z.number().nullable(),
      wasMarked: z.boolean().optional().default(false),
    })
  ),
});

type Ok = {
  score: number;
  maxScore: number;
  correct: number;
  wrong: number;
  skipped: number;
  attempted: number;
  accuracy: number;
  attemptId: string;
};

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let parsed;
  try {
    parsed = bodySchema.safeParse(await req.json());
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", detail: parsed.error.flatten() }, { status: 400 });
  }
  const { mockVersionId, answers } = parsed.data;

  const version = await prisma.mockTestVersion.findUnique({
    where: { id: mockVersionId },
    include: {
      mock: { select: { markedPerCorrect: true, negativePerWrong: true, id: true } },
    },
  });
  if (!version) {
    return NextResponse.json({ error: "Mock not found" }, { status: 404 });
  }

  const questionRows = await prisma.mockQuestion.findMany({
    where: { versionId: version.id },
    select: { questionId: true, question: { select: { id: true, correctAnswerIndex: true } } },
  });
  const byQuestion = new Map(
    questionRows.map((r) => [r.questionId, r.question.correctAnswerIndex])
  );

  let score = 0;
  let correct = 0;
  let wrong = 0;
  let skipped = 0;
  let attempted = 0;

  for (const a of answers) {
    const correctIdx = byQuestion.get(a.questionId);
    if (a.selectedIndex == null || correctIdx == null) {
      skipped++;
      continue;
    }
    attempted++;
    if (a.selectedIndex === correctIdx) {
      correct++;
      score += version.mock.markedPerCorrect;
    } else {
      wrong++;
      score -= version.mock.negativePerWrong;
    }
  }

  const maxScore = questionRows.length * version.mock.markedPerCorrect;
  const result = {
    score: Math.max(0, Math.round(score * 100) / 100),
    maxScore,
    correct,
    wrong,
    skipped,
    attempted,
    accuracy: attempted > 0 ? (correct / attempted) * 100 : 0,
  };

  const attempt = await prisma.mockAttempt.create({
    data: {
      mockVersionId,
      userId: session.sub,
      submittedAt: new Date(),
      score: result.score,
      maxScore: result.maxScore,
      correct,
      wrong,
      skipped,
      attempted,
      accuracy: result.accuracy,
      answers: {
        create: answers.map((a) => ({
          questionId: a.questionId,
          selectedIndex: a.selectedIndex,
          isCorrect: a.selectedIndex != null && byQuestion.get(a.questionId) === a.selectedIndex,
          wasMarked: a.wasMarked,
        })),
      },
    },
  });

  const ok: Ok = { ...result, attemptId: attempt.id };
  return NextResponse.json(ok);
}

export const runtime = "nodejs";
