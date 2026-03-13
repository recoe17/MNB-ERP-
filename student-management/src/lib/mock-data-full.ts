import {
  SchoolClass,
  Subject,
  User,
  Payment,
  FeeStructure,
  MarkRecord,
} from "@/types";
import { mockStudents } from "./mock-data";

export const mockUsers: User[] = [
  { id: "u1", name: "Admin User", email: "admin@mnb.edu", role: "admin" },
  { id: "u2", name: "Tinashe Mapera", email: "teacher@mnb.edu", role: "teacher" },
  { id: "u3", name: "Tsitsi Mudzingwa", email: "parent@mnb.edu", role: "parent" },
  { id: "u4", name: "Finance Officer", email: "finance@mnb.edu", role: "finance" },
];

export const mockClasses: SchoolClass[] = [
  { id: "c1", name: "Form 1A", form: "1", stream: "A", capacity: 35 },
  { id: "c2", name: "Form 1B", form: "1", stream: "B", capacity: 35 },
  { id: "c3", name: "Form 2A", form: "2", stream: "A", capacity: 35 },
  { id: "c4", name: "Form 2B", form: "2", stream: "B", capacity: 35 },
  { id: "c5", name: "Form 3A", form: "3", stream: "A", capacity: 30 },
  { id: "c6", name: "Form 4A", form: "4", stream: "A", capacity: 30 },
];

export const mockSubjects: Subject[] = [
  { id: "s1", name: "Mathematics", code: "MATH" },
  { id: "s2", name: "English", code: "ENG" },
  { id: "s3", name: "Science", code: "SCI" },
  { id: "s4", name: "History", code: "HIST" },
  { id: "s5", name: "Geography", code: "GEO" },
  { id: "s6", name: "Computer Studies", code: "CS" },
];

export const mockFeeStructures: FeeStructure[] = [
  { id: "f1", classId: "c1", term: "Term 1 2024", amount: 500, dueDate: "2024-02-01" },
  { id: "f2", classId: "c2", term: "Term 1 2024", amount: 500, dueDate: "2024-02-01" },
  { id: "f3", classId: "c3", term: "Term 1 2024", amount: 550, dueDate: "2024-02-01" },
  { id: "f4", classId: "c4", term: "Term 1 2024", amount: 550, dueDate: "2024-02-01" },
  { id: "f5", classId: "c5", term: "Term 1 2024", amount: 600, dueDate: "2024-02-01" },
  { id: "f6", classId: "c6", term: "Term 1 2024", amount: 650, dueDate: "2024-02-01" },
];

export const mockPayments: Payment[] = [
  { id: "p1", studentId: "1", amount: 500, date: "2024-01-15", method: "mobile_money", receiptNo: "RCP-001", term: "Term 1 2024" },
  { id: "p2", studentId: "2", amount: 250, date: "2024-01-20", method: "cash", receiptNo: "RCP-002", term: "Term 1 2024" },
  { id: "p3", studentId: "1", amount: 500, date: "2024-02-10", method: "transfer", receiptNo: "RCP-003", term: "Term 2 2024" },
];

export const mockMarks: MarkRecord[] = [
  { id: "m1", studentId: "1", subjectId: "s1", type: "exam", mark: 85, maxMark: 100, term: "Term 1 2024", date: "2024-03-01" },
  { id: "m2", studentId: "1", subjectId: "s2", type: "exam", mark: 78, maxMark: 100, term: "Term 1 2024", date: "2024-03-01" },
  { id: "m3", studentId: "2", subjectId: "s1", type: "exam", mark: 72, maxMark: 100, term: "Term 1 2024", date: "2024-03-01" },
  { id: "m4", studentId: "2", subjectId: "s2", type: "exam", mark: 68, maxMark: 100, term: "Term 1 2024", date: "2024-03-01" },
];
