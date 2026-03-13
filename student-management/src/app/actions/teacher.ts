"use server";

import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

async function getTeacherId(): Promise<string | null> {
  const { userId } = await auth();
  return userId;
}

export async function getTeacherClasses() {
  const teacherId = await getTeacherId();
  if (!teacherId) return [];
  const assignments = await prisma.teacherClassAssignment.findMany({
    where: { teacherId },
    include: { class: true, subject: true },
  });
  return assignments.map((a) => ({
    id: a.id,
    classId: a.classId,
    className: a.class.name,
    subjectName: a.subject?.name ?? null,
  }));
}

export async function getClassStudents(classId: string) {
  const students = await prisma.student.findMany({
    where: { classId },
    orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
  });
  return students.map((s) => ({
    id: s.id,
    studentId: s.studentId,
    firstName: s.firstName,
    lastName: s.lastName,
    email: s.email,
    status: s.status,
  }));
}

// Teaching materials
export async function getTeachingMaterials(classId?: string) {
  const teacherId = await getTeacherId();
  if (!teacherId) return [];
  const where: { teacherId: string; classId?: string } = { teacherId };
  if (classId) where.classId = classId;
  const list = await prisma.teachingMaterial.findMany({
    where,
    include: { schoolClass: true, subject: true },
    orderBy: { createdAt: "desc" },
  });
  return list.map((m) => ({
    id: m.id,
    classId: m.classId,
    className: m.schoolClass.name,
    subjectName: m.subject?.name ?? null,
    title: m.title,
    description: m.description,
    url: m.url,
    type: m.type,
    createdAt: m.createdAt.toISOString(),
  }));
}

export async function createTeachingMaterial(data: {
  classId: string;
  subjectId?: string;
  title: string;
  description?: string;
  url?: string;
  type?: string;
}) {
  const teacherId = await getTeacherId();
  if (!teacherId) throw new Error("Unauthorized");
  await prisma.teachingMaterial.create({
    data: {
      classId: data.classId,
      subjectId: data.subjectId || null,
      teacherId,
      title: data.title,
      description: data.description || null,
      url: data.url || null,
      type: data.type || "notes",
    },
  });
  revalidatePath("/teacher");
}

export async function deleteTeachingMaterial(id: string) {
  await prisma.teachingMaterial.delete({ where: { id } });
  revalidatePath("/teacher");
}

// Lesson plans
export async function getLessonPlans(classId?: string) {
  const teacherId = await getTeacherId();
  if (!teacherId) return [];
  const where: { teacherId: string; classId?: string } = { teacherId };
  if (classId) where.classId = classId;
  const list = await prisma.lessonPlan.findMany({
    where,
    include: { schoolClass: true, subject: true },
    orderBy: { planDate: "desc" },
  });
  return list.map((l) => ({
    id: l.id,
    classId: l.classId,
    className: l.schoolClass.name,
    subjectName: l.subject?.name ?? null,
    title: l.title,
    content: l.content,
    planDate: l.planDate.toISOString().split("T")[0],
    createdAt: l.createdAt.toISOString(),
  }));
}

export async function createLessonPlan(data: {
  classId: string;
  subjectId?: string;
  title: string;
  content: string;
  planDate: string;
}) {
  const teacherId = await getTeacherId();
  if (!teacherId) throw new Error("Unauthorized");
  await prisma.lessonPlan.create({
    data: {
      classId: data.classId,
      subjectId: data.subjectId || null,
      teacherId,
      title: data.title,
      content: data.content,
      planDate: new Date(data.planDate),
    },
  });
  revalidatePath("/teacher");
}

export async function deleteLessonPlan(id: string) {
  await prisma.lessonPlan.delete({ where: { id } });
  revalidatePath("/teacher");
}

// Attendance
export async function getAttendance(classId: string, date: string) {
  const students = await prisma.student.findMany({
    where: { classId },
    orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
  });
  const dateObj = new Date(date);
  const records = await prisma.attendance.findMany({
    where: {
      date: { gte: dateObj, lt: new Date(dateObj.getTime() + 86400000) },
      studentId: { in: students.map((s) => s.id) },
    },
  });
  const byStudent: Record<string, { status: string; remarks?: string }> = {};
  records.forEach((r) => {
    byStudent[r.studentId] = { status: r.status, remarks: r.remarks ?? undefined };
  });
  return students.map((s) => ({
    id: s.id,
    studentId: s.studentId,
    firstName: s.firstName,
    lastName: s.lastName,
    status: byStudent[s.id]?.status ?? "present",
    remarks: byStudent[s.id]?.remarks,
    recordId: records.find((r) => r.studentId === s.id)?.id,
  }));
}

export async function recordAttendance(data: {
  studentId: string;
  date: string;
  status: string;
  remarks?: string;
}) {
  const existing = await prisma.attendance.findFirst({
    where: {
      studentId: data.studentId,
      date: { gte: new Date(data.date), lt: new Date(new Date(data.date).getTime() + 86400000) },
    },
  });
  const payload = {
    studentId: data.studentId,
    date: new Date(data.date),
    status: data.status,
    remarks: data.remarks || null,
  };
  if (existing) {
    await prisma.attendance.update({ where: { id: existing.id }, data: payload });
  } else {
    await prisma.attendance.create({ data: payload });
  }
  revalidatePath("/teacher");
}

export async function recordBulkAttendance(records: Array<{ studentId: string; status: string; remarks?: string }>, date: string) {
  const dateObj = new Date(date);
  for (const r of records) {
    const existing = await prisma.attendance.findFirst({
      where: {
        studentId: r.studentId,
        date: { gte: dateObj, lt: new Date(dateObj.getTime() + 86400000) },
      },
    });
    const payload = {
      studentId: r.studentId,
      date: dateObj,
      status: r.status,
      remarks: r.remarks || null,
    };
    if (existing) {
      await prisma.attendance.update({ where: { id: existing.id }, data: payload });
    } else {
      await prisma.attendance.create({ data: payload });
    }
  }
  revalidatePath("/teacher");
}

export async function getAttendanceHistory(classId: string, fromDate?: string, toDate?: string) {
  const where: { student: { classId: string }; date?: object } = { student: { classId } };
  if (fromDate || toDate) {
    where.date = {};
    if (fromDate) (where.date as Record<string, Date>).gte = new Date(fromDate);
    if (toDate) (where.date as Record<string, Date>).lte = new Date(toDate);
  }
  const list = await prisma.attendance.findMany({
    where,
    include: { student: true },
    orderBy: { date: "desc" },
  });
  return list.map((a) => ({
    id: a.id,
    studentId: a.student.id,
    studentName: `${a.student.firstName} ${a.student.lastName}`,
    date: a.date.toISOString().split("T")[0],
    status: a.status,
    remarks: a.remarks,
  }));
}

// Marks
export async function getMarksByClass(classId: string, subjectId?: string, term?: string) {
  const where: { student: { classId: string }; subjectId?: string; term?: string } = { student: { classId } };
  if (subjectId) where.subjectId = subjectId;
  if (term) where.term = term;
  const list = await prisma.mark.findMany({
    where,
    include: { student: true, subject: true },
    orderBy: [{ date: "desc" }, { type: "asc" }],
  });
  return list.map((m) => ({
    id: m.id,
    studentId: m.studentId,
    studentName: `${m.student.firstName} ${m.student.lastName}`,
    subjectName: m.subject.name,
    type: m.type,
    mark: m.mark,
    maxMark: m.maxMark,
    term: m.term,
    date: m.date.toISOString().split("T")[0],
  }));
}

export async function recordMark(data: {
  studentId: string;
  subjectId: string;
  type: string;
  mark: number;
  maxMark: number;
  term: string;
  date?: string;
}) {
  await prisma.mark.create({
    data: {
      studentId: data.studentId,
      subjectId: data.subjectId,
      type: data.type,
      mark: data.mark,
      maxMark: data.maxMark,
      term: data.term,
      date: data.date ? new Date(data.date) : new Date(),
    },
  });
  revalidatePath("/teacher");
}

export async function getPerformanceAnalytics(classId: string, term?: string) {
  const students = await prisma.student.findMany({ where: { classId } });
  const marks = await prisma.mark.findMany({
    where: { studentId: { in: students.map((s) => s.id) }, ...(term && { term }) },
    include: { subject: true },
  });
  const byStudent: Record<string, { marks: number[]; totals: number[] }> = {};
  students.forEach((s) => { byStudent[s.id] = { marks: [], totals: [] }; });
  marks.forEach((m) => {
    if (byStudent[m.studentId]) {
      byStudent[m.studentId].marks.push((m.mark / m.maxMark) * 100);
      byStudent[m.studentId].totals.push(m.mark);
    }
  });
  const classMarks = marks.map((m) => (m.mark / m.maxMark) * 100);
  return {
    classAverage: classMarks.length ? classMarks.reduce((a, b) => a + b, 0) / classMarks.length : 0,
    topPerformers: students
      .map((s) => ({
        id: s.id,
        name: `${s.firstName} ${s.lastName}`,
        avg: byStudent[s.id]?.marks.length
          ? byStudent[s.id].marks.reduce((a, b) => a + b, 0) / byStudent[s.id].marks.length
          : 0,
      }))
      .sort((a, b) => b.avg - a.avg)
      .slice(0, 10),
    atRisk: students
      .filter((s) => {
        const avg = byStudent[s.id]?.marks.length
          ? byStudent[s.id].marks.reduce((a, b) => a + b, 0) / byStudent[s.id].marks.length
          : 0;
        return avg < 40;
      })
      .map((s) => ({
        id: s.id,
        name: `${s.firstName} ${s.lastName}`,
      })),
  };
}

// Homework
export async function getHomeworkAssignments(classId?: string) {
  const teacherId = await getTeacherId();
  if (!teacherId) return [];
  const where: { teacherId: string; classId?: string } = { teacherId };
  if (classId) where.classId = classId;
  const list = await prisma.homeworkAssignment.findMany({
    where,
    include: { schoolClass: true, subject: true, submissions: true },
    orderBy: { dueDate: "desc" },
  });
  return list.map((h) => ({
    id: h.id,
    classId: h.classId,
    className: h.schoolClass.name,
    subjectName: h.subject?.name ?? null,
    title: h.title,
    description: h.description,
    dueDate: h.dueDate.toISOString().split("T")[0],
    totalSubmissions: h.submissions.length,
    submitted: h.submissions.filter((s) => s.status === "submitted").length,
  }));
}

export async function createHomeworkAssignment(data: {
  classId: string;
  subjectId?: string;
  title: string;
  description?: string;
  dueDate: string;
}) {
  const teacherId = await getTeacherId();
  if (!teacherId) throw new Error("Unauthorized");
  const students = await prisma.student.findMany({ where: { classId: data.classId } });
  const assignment = await prisma.homeworkAssignment.create({
    data: {
      classId: data.classId,
      subjectId: data.subjectId || null,
      teacherId,
      title: data.title,
      description: data.description || null,
      dueDate: new Date(data.dueDate),
    },
  });
  await prisma.homeworkSubmission.createMany({
    data: students.map((s) => ({
      assignmentId: assignment.id,
      studentId: s.id,
      status: "pending",
    })),
  });
  revalidatePath("/teacher");
}

export async function recordHomeworkSubmission(assignmentId: string, studentId: string, status: string, remarks?: string) {
  const sub = await prisma.homeworkSubmission.findFirst({ where: { assignmentId, studentId } });
  if (sub) {
    await prisma.homeworkSubmission.update({
      where: { id: sub.id },
      data: {
        status,
        ...(status === "submitted" && { submittedAt: new Date() }),
        remarks: remarks ?? sub.remarks,
      },
    });
  }
  revalidatePath("/teacher");
}

export async function getHomeworkSubmissions(assignmentId: string) {
  const list = await prisma.homeworkSubmission.findMany({
    where: { assignmentId },
    include: { student: true },
  });
  return list.map((s) => ({
    id: s.id,
    studentId: s.studentId,
    studentName: `${s.student.firstName} ${s.student.lastName}`,
    status: s.status,
    submittedAt: s.submittedAt?.toISOString() ?? null,
    remarks: s.remarks,
  }));
}

// Disciplinary
export async function getDisciplinaryRecords(studentId?: string) {
  const teacherId = await getTeacherId();
  if (!teacherId) return [];
  const where: { teacherId: string; studentId?: string } = { teacherId };
  if (studentId) where.studentId = studentId;
  const list = await prisma.disciplinaryRecord.findMany({
    where,
    include: { student: true },
    orderBy: { date: "desc" },
  });
  return list.map((r) => ({
    id: r.id,
    studentId: r.studentId,
    studentName: `${r.student.firstName} ${r.student.lastName}`,
    type: r.type,
    description: r.description,
    date: r.date.toISOString().split("T")[0],
  }));
}

export async function createDisciplinaryRecord(data: {
  studentId: string;
  type: string;
  description: string;
  date: string;
}) {
  const teacherId = await getTeacherId();
  if (!teacherId) throw new Error("Unauthorized");
  await prisma.disciplinaryRecord.create({
    data: {
      studentId: data.studentId,
      teacherId,
      type: data.type,
      description: data.description,
      date: new Date(data.date),
    },
  });
  revalidatePath("/teacher");
}

// Recommendations
export async function getRecommendations() {
  const teacherId = await getTeacherId();
  if (!teacherId) return [];
  const list = await prisma.studentRecommendation.findMany({
    where: { teacherId },
    include: { student: true },
    orderBy: { createdAt: "desc" },
  });
  return list.map((r) => ({
    id: r.id,
    studentId: r.studentId,
    studentName: `${r.student.firstName} ${r.student.lastName}`,
    type: r.type,
    description: r.description,
    createdAt: r.createdAt.toISOString(),
  }));
}

export async function createRecommendation(data: { studentId: string; type: string; description: string }) {
  const teacherId = await getTeacherId();
  if (!teacherId) throw new Error("Unauthorized");
  await prisma.studentRecommendation.create({
    data: {
      studentId: data.studentId,
      teacherId,
      type: data.type,
      description: data.description,
    },
  });
  revalidatePath("/teacher");
}
