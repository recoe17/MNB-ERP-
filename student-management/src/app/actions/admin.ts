"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

// Classes
export async function createClass(data: { name: string; form: string; stream: string; capacity: number; campusId?: string }) {
  const c = await prisma.schoolClass.create({
    data: {
      name: data.name,
      form: data.form,
      stream: data.stream,
      capacity: data.capacity || 35,
      campusId: data.campusId || null,
    },
  });
  revalidatePath("/admin");
  return c;
}

export async function updateClass(id: string, data: Partial<{ name: string; form: string; stream: string; capacity: number; campusId: string }>) {
  await prisma.schoolClass.update({
    where: { id },
    data: { ...data, campusId: data.campusId || undefined },
  });
  revalidatePath("/admin");
}

export async function deleteClass(id: string) {
  await prisma.schoolClass.delete({ where: { id } });
  revalidatePath("/admin");
}

// Subjects
export async function createSubject(data: { name: string; code: string }) {
  const s = await prisma.subject.create({ data });
  revalidatePath("/admin");
  return s;
}

export async function updateSubject(id: string, data: { name: string; code: string }) {
  await prisma.subject.update({ where: { id }, data });
  revalidatePath("/admin");
}

export async function deleteSubject(id: string) {
  await prisma.subject.delete({ where: { id } });
  revalidatePath("/admin");
}

// Announcements
export async function getAnnouncements() {
  return prisma.announcement.findMany({ orderBy: { createdAt: "desc" } });
}

export async function createAnnouncement(data: { title: string; content: string }) {
  await prisma.announcement.create({ data });
  revalidatePath("/admin");
  revalidatePath("/dashboard");
}

export async function deleteAnnouncement(id: string) {
  await prisma.announcement.delete({ where: { id } });
  revalidatePath("/admin");
}

// Terms (School Calendar)
export async function getTerms() {
  return prisma.term.findMany({ orderBy: { startDate: "desc" } });
}

export async function createTerm(data: { name: string; startDate: Date; endDate: Date }) {
  await prisma.term.create({ data });
  revalidatePath("/admin");
}

export async function deleteTerm(id: string) {
  await prisma.term.delete({ where: { id } });
  revalidatePath("/admin");
}

// Teacher assignments
export async function getTeacherAssignments() {
  return prisma.teacherClassAssignment.findMany({
    include: { class: true },
  });
}

export async function assignTeacherToClass(data: { classId: string; teacherId: string; teacherName: string; subjectId?: string }) {
  await prisma.teacherClassAssignment.create({
    data: {
      classId: data.classId,
      teacherId: data.teacherId,
      teacherName: data.teacherName,
      subjectId: data.subjectId || null,
    },
  });
  revalidatePath("/admin");
}

export async function removeTeacherAssignment(id: string) {
  await prisma.teacherClassAssignment.delete({ where: { id } });
  revalidatePath("/admin");
}
