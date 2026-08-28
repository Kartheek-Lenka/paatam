import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type Result = {
  type: string;
  id: string;
  title: string;
  subtitle?: string;
  href: string;
};

export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = url.searchParams.get("q")?.trim() ?? "";
  const lang = url.searchParams.get("lang") ?? "en";
  const limit = Math.min(Number(url.searchParams.get("limit")) || 8, 20);

  if (q.length < 2) return NextResponse.json({ results: [] });

  const results: Result[] = [];

  const concepts = await prisma.concept.findMany({
    where: {
      status: "VERIFIED",
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { oneLiner: { contains: q, mode: "insensitive" } },
      ],
    },
    include: { subject: true, topic: true },
    take: limit,
    orderBy: { name: "asc" },
  });
  for (const c of concepts) {
    results.push({
      type: "Concept",
      id: c.id,
      title: c.name,
      subtitle: c.subject?.name ?? undefined,
      href: `/${lang}/learn/${c.subject?.slug ?? "general"}/${c.topic?.slug ?? "general"}/${c.slug}`,
    });
  }

  const exams = await prisma.exam.findMany({
    where: { name: { contains: q, mode: "insensitive" } },
    take: limit,
    orderBy: { name: "asc" },
  });
  for (const e of exams) {
    results.push({
      type: "Exam",
      id: e.id,
      title: e.name,
      href: `/${lang}/exams/${e.slug}`,
    });
  }

  const books = await prisma.book.findMany({
    where: { title: { contains: q, mode: "insensitive" } },
    take: limit,
    orderBy: { title: "asc" },
  });
  for (const b of books) {
    results.push({
      type: "Book",
      id: b.id,
      title: b.title,
      subtitle: b.subject ?? undefined,
      href: `/${lang}/textbooks`,
    });
  }

  return NextResponse.json({ results });
}

export const runtime = "nodejs";
