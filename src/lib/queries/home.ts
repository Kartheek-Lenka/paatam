import { prisma } from "@/lib/prisma";
import { cache } from "react";

/** Returns the primary exam for the currently signed-in user, else null. */
export const getPrimaryExam = cache(async (userId?: string) => {
  if (userId) {
    const userExam = await prisma.userExam.findFirst({
      where: { userId, isPrimary: true },
      include: { exam: true },
    });
    if (userExam) return userExam.exam;
  }
  // Fall back to the first published, active exam.
  const exam = await prisma.exam.findFirst({
    where: { isActive: true },
    orderBy: { displayOrder: "asc" },
  });
  return exam;
});
