export type GradeLevel = "Freshman" | "Sophomore" | "Junior" | "Senior" | "Graduate";

export type EnrollmentStatus = "Active" | "Inactive" | "Graduated" | "Suspended";

export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  studentId: string;
  dateOfBirth: string;
  gradeLevel: GradeLevel;
  major: string;
  classId?: string; // School class (Form 1A, etc.)
  enrollmentStatus: EnrollmentStatus;
  enrollmentDate: string;
  parentId?: string;
  avatar?: string;
  phone?: string;
  address?: string;
}

export interface StudentFormData extends Omit<Student, "id" | "studentId"> {
  studentId?: string;
}
