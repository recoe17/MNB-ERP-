"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

function toStudent(s: {
  id: string;
  studentId: string;
  firstName: string;
  lastName: string;
  email: string;
  dateOfBirth: Date | null;
  gradeLevel: string;
  major: string;
  status: string;
  enrollmentDate: Date;
  phone: string | null;
}) {
  return {
    id: s.id,
    studentId: s.studentId,
    firstName: s.firstName,
    lastName: s.lastName,
    email: s.email,
    dateOfBirth: s.dateOfBirth?.toISOString().split("T")[0] ?? "",
    gradeLevel: s.gradeLevel,
    major: s.major,
    enrollmentStatus: s.status,
    enrollmentDate: s.enrollmentDate.toISOString().split("T")[0],
    phone: s.phone ?? undefined,
    classId: undefined,
  };
}

export async function getStudents() {
  const list = await prisma.student.findMany({ orderBy: { enrollmentDate: "desc" } });
  return list.map(toStudent);
}

export async function addStudent(data: {
  firstName: string;
  lastName: string;
  email: string;
  studentId?: string;
  dateOfBirth?: string;
  gradeLevel: string;
  major: string;
  enrollmentStatus: string;
  enrollmentDate: string;
  phone?: string;
}) {
  const year = new Date().getFullYear();
  const random = Math.floor(1000 + Math.random() * 9000);
  const studentId = data.studentId || `STU-${year}-${random}`;
  const student = await prisma.student.create({
    data: {
      studentId,
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : null,
      gradeLevel: data.gradeLevel,
      major: data.major,
      status: data.enrollmentStatus || "Active",
      enrollmentDate: new Date(data.enrollmentDate || Date.now()),
      phone: data.phone,
    },
  });
  revalidatePath("/students");
  revalidatePath("/dashboard");
  return toStudent(student);
}

export async function updateStudent(id: string, data: Partial<{
  firstName: string;
  lastName: string;
  email: string;
  dateOfBirth: string;
  gradeLevel: string;
  major: string;
  enrollmentStatus: string;
  enrollmentDate: string;
  phone: string;
}>) {
  const student = await prisma.student.update({
    where: { id },
    data: {
      ...(data.firstName && { firstName: data.firstName }),
      ...(data.lastName && { lastName: data.lastName }),
      ...(data.email && { email: data.email }),
      ...(data.dateOfBirth && { dateOfBirth: new Date(data.dateOfBirth) }),
      ...(data.gradeLevel && { gradeLevel: data.gradeLevel }),
      ...(data.major && { major: data.major }),
      ...(data.enrollmentStatus && { status: data.enrollmentStatus }),
      ...(data.enrollmentDate && { enrollmentDate: new Date(data.enrollmentDate) }),
      ...(data.phone !== undefined && { phone: data.phone }),
    },
  });
  revalidatePath("/students");
  revalidatePath("/dashboard");
  return toStudent(student);
}

export async function deleteStudent(id: string) {
  await prisma.student.delete({ where: { id } });
  revalidatePath("/students");
  revalidatePath("/dashboard");
}
