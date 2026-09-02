import { prisma } from "@/lib/prisma";
import { cache } from "react";
import { getPrimaryExam } from "@/lib/queries/home";

export const getDashboardData = cache(async (userId: string) => {
  const startOfToday = new Date();
  startOfToday.setUTCHours(0, 0, 0, 0);

  const [
    primaryExam,
    attemptsAgg,
    mockAttempts,
    bookmarks,
    planItems,
    revisionDue,
    materials,
  ] = await Promise.all([
    getPrimaryExam(),
    prisma.questionAttempt.aggregate({
      where: { userId },
      _count: true,
      _sum: { timeMs: true },
    }),
    prisma.mockAttempt.findMany({
      where: { userId, submittedAt: { not: null } },
      include: {
        mockVersion: { select: { versionLabel: true, mock: { select: { title: true } } } },
      },
      orderBy: { submittedAt: "desc" },
      take: 3,
    }),
    prisma.bookmark.count({ where: { userId } }),
    prisma.studyPlan.findFirst({
      where: { userId, active: true },
      include: { items: { where: { done: false }, orderBy: { day: "asc" }, take: 6 } },
    }),
    prisma.revisionItem.count({ where: { userId, dueAt: { lte: new Date() } } }),
    prisma.concept.findMany({
      where: { status: "VERIFIED" },
      include: {
        topic: { select: { slug: true, name: true, nameTe: true } },
        subject: { select: { slug: true, name: true, nameTe: true } },
        _count: { select: { questions: true } },
      },
      orderBy: { updatedAt: "desc" },
      take: 4,
    }),
  ]);

  const submitted = mockAttempts.filter((m) => m.accuracy != null);
  const avgAccuracy = submitted.length
    ? submitted.reduce((s, m) => s + (m.accuracy ?? 0), 0) / submitted.length
    : 0;

  const streak = await computeStreak(userId);

  return {
    primaryExam,
    totalAttempts: attemptsAgg._count,
    totalStudyMs: attemptsAgg._sum.timeMs ?? 0,
    mockAttempts: submitted,
    mockCount: submitted.length,
    avgAccuracy,
    bookmarks,
    plan: planItems,
    revisionDue,
    materials,
    streak,
  };
});

/** Consecutive days with at least one learning action, up to today. */
async function computeStreak(userId: string) {
  const days = await prisma.questionAttempt.findMany({
    where: { userId },
    select: { createdAt: true },
    distinct: ["createdAt"],
    orderBy: { createdAt: "desc" },
  });
  const set = new Set(days.map((d) => d.createdAt.toISOString().slice(0, 10)));
  let streak = 0;
  const cursor = new Date();
  cursor.setUTCHours(12, 0, 0, 0);
  if (!set.has(cursor.toISOString().slice(0, 10))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (set.has(cursor.toISOString().slice(0, 10))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

/** Subject-level progress for the analytics / progress pages. */
export const getSubjectProgress = cache(async (userId: string) => {
  const attempts = await prisma.questionAttempt.findMany({
    where: { userId, isCorrect: { not: null } },
    select: { isCorrect: true, question: { select: { subjectId: true } } },
  });

  const bySubject = new Map<
    string,
    { total: number; correct: number }
  >();
  for (const a of attempts) {
    const sid = a.question?.subjectId ?? "unknown";
    const cur = bySubject.get(sid) ?? { total: 0, correct: 0 };
    cur.total++;
    if (a.isCorrect) cur.correct++;
    bySubject.set(sid, cur);
  }

  const subjects = await prisma.subject.findMany({
    where: { id: { in: [...bySubject.keys()].filter((k) => k !== "unknown") } },
    select: { id: true, slug: true, name: true, nameTe: true },
  });

  return subjects.map((s) => {
    const d = bySubject.get(s.id) ?? { total: 0, correct: 0 };
    return {
      subject: s,
      total: d.total,
      correct: d.correct,
      accuracy: d.total ? (d.correct / d.total) * 100 : 0,
    };
  });
});