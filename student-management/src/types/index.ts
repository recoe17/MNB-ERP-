// Re-export student types (extended for school)
export type { Student, EnrollmentStatus } from "./student";

export type UserRole = "admin" | "teacher" | "parent" | "finance" | "cashier" | "bursar";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export interface Campus {
  id: string;
  name: string;
}

export interface SchoolClass {
  id: string;
  name: string;
  form: string;
  stream: string;
  capacity: number;
  campusId?: string | null;
  campus?: Campus | null;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
}

export interface FeeStructure {
  id: string;
  classId: string;
  term: string;
  amount: number;
  dueDate: string;
}

export interface Payment {
  id: string;
  studentId: string;
  amount: number;
  date: string;
  method: "cash" | "transfer" | "mobile_money";
  receiptNo: string;
  term: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string;
  status: "present" | "absent" | "late";
  remarks?: string;
}

export interface MarkRecord {
  id: string;
  studentId: string;
  subjectId: string;
  type: "exercise" | "assignment" | "test" | "exam";
  mark: number;
  maxMark: number;
  term: string;
  date: string;
}
