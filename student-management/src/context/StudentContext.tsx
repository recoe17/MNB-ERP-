"use client";

import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { Student } from "@/types/student";
import { getStudents, addStudent as addStudentAction, updateStudent as updateStudentAction, deleteStudent as deleteStudentAction } from "@/app/actions/students";

interface StudentContextType {
  students: Student[];
  loading: boolean;
  addStudent: (student: Omit<Student, "id">) => Promise<void>;
  updateStudent: (id: string, student: Partial<Student>) => Promise<void>;
  deleteStudent: (id: string) => Promise<void>;
  getStudentById: (id: string) => Student | undefined;
  refresh: () => Promise<void>;
}

const StudentContext = createContext<StudentContextType | undefined>(undefined);

export function StudentProvider({ children }: { children: React.ReactNode }) {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const list = await getStudents();
      setStudents(list as Student[]);
    } catch {
      setStudents([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addStudent = useCallback(async (student: Omit<Student, "id">) => {
    const created = await addStudentAction({
      firstName: student.firstName,
      lastName: student.lastName,
      email: student.email,
      studentId: student.studentId,
      dateOfBirth: student.dateOfBirth || undefined,
      gradeLevel: student.gradeLevel,
      major: student.major,
      enrollmentStatus: student.enrollmentStatus,
      enrollmentDate: student.enrollmentDate,
      phone: student.phone,
    });
    setStudents((prev) => [created as Student, ...prev]);
  }, []);

  const updateStudent = useCallback(async (id: string, updates: Partial<Student>) => {
    const updated = await updateStudentAction(id, {
      firstName: updates.firstName,
      lastName: updates.lastName,
      email: updates.email,
      dateOfBirth: updates.dateOfBirth,
      gradeLevel: updates.gradeLevel,
      major: updates.major,
      enrollmentStatus: updates.enrollmentStatus,
      enrollmentDate: updates.enrollmentDate,
      phone: updates.phone,
    });
    setStudents((prev) => prev.map((s) => (s.id === id ? (updated as Student) : s)));
  }, []);

  const deleteStudent = useCallback(async (id: string) => {
    await deleteStudentAction(id);
    setStudents((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const getStudentById = useCallback(
    (id: string) => students.find((s) => s.id === id),
    [students]
  );

  return (
    <StudentContext.Provider
      value={{
        students,
        loading,
        addStudent,
        updateStudent,
        deleteStudent,
        getStudentById,
        refresh,
      }}
    >
      {children}
    </StudentContext.Provider>
  );
}

export function useStudents() {
  const context = useContext(StudentContext);
  if (!context) {
    throw new Error("useStudents must be used within StudentProvider");
  }
  return context;
}
