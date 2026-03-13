"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function getCampuses() {
  return prisma.campus.findMany({ orderBy: { name: "asc" } });
}

export async function getClasses() {
  return prisma.schoolClass.findMany({
    include: { campus: true },
  });
}

export async function getSubjects() {
  return prisma.subject.findMany();
}

export async function getPayments() {
  const list = await prisma.payment.findMany({ orderBy: { date: "desc" } });
  return list.map((p) => ({
    id: p.id,
    studentId: p.studentId,
    amount: p.amount,
    date: p.date.toISOString().split("T")[0],
    method: p.method as "cash" | "transfer" | "mobile_money",
    receiptNo: p.receiptNo,
    term: p.term,
  }));
}

export async function getFeeStructures() {
  const list = await prisma.feeStructure.findMany();
  return list.map((f) => ({
    id: f.id,
    classId: f.classId,
    term: f.term,
    amount: f.amount,
    dueDate: f.dueDate.toISOString().split("T")[0],
  }));
}

export async function addPayment(data: {
  studentId: string;
  amount: number;
  method: string;
  term: string;
  receiptNo: string;
}) {
  await prisma.payment.create({
    data: {
      studentId: data.studentId,
      amount: data.amount,
      date: new Date(),
      method: data.method,
      receiptNo: data.receiptNo,
      term: data.term,
    },
  });
  revalidatePath("/finance");
  revalidatePath("/dashboard");
}

export async function getPaymentsByDate(date: string) {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(date);
  end.setHours(23, 59, 59, 999);
  const list = await prisma.payment.findMany({
    where: { date: { gte: start, lte: end } },
    orderBy: { createdAt: "desc" },
    include: { student: true },
  });
  return list.map((p) => ({
    id: p.id,
    studentId: p.studentId,
    studentName: `${p.student.firstName} ${p.student.lastName}`,
    amount: p.amount,
    method: p.method,
    receiptNo: p.receiptNo,
    term: p.term,
    date: p.date.toISOString().split("T")[0],
  }));
}

export async function getFinancialSummary(term?: string) {
  const students = await prisma.student.findMany({ where: { status: "Active" }, include: { schoolClass: true } });
  const feeStructures = await prisma.feeStructure.findMany();
  const payments = await prisma.payment.findMany(term ? { where: { term } } : undefined);

  let totalReceivable = 0;
  for (const s of students) {
    if (s.classId) {
      const fee = feeStructures.find((f) => f.classId === s.classId && (!term || f.term === term));
      totalReceivable += fee ? fee.amount : 0;
    }
  }
  if (students.length > 0 && feeStructures.length === 0) {
    totalReceivable = 0;
  }

  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
  const amountOwed = totalReceivable - totalPaid;

  return {
    totalReceivable,
    totalPaid,
    amountOwed,
  };
}
