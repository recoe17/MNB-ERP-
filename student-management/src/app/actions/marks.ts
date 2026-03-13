"use server";

import { prisma } from "@/lib/db";

export async function getMarks() {
  const list = await prisma.mark.findMany({
    orderBy: { date: "desc" },
    include: { subject: true, student: true },
  });
  return list.map((m) => ({
    id: m.id,
    studentId: m.studentId,
    subjectId: m.subjectId,
    subjectName: m.subject.name,
    type: m.type,
    mark: m.mark,
    maxMark: m.maxMark,
    term: m.term,
    date: m.date.toISOString().split("T")[0],
  }));
}
