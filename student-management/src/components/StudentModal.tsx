"use client";

import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { Student, GradeLevel, EnrollmentStatus } from "@/types/student";
import { useStudents } from "@/context/StudentContext";
import { cn, generateStudentId } from "@/lib/utils";

const GRADE_LEVELS: GradeLevel[] = [
  "Freshman",
  "Sophomore",
  "Junior",
  "Senior",
  "Graduate",
];

const STATUS_OPTIONS: EnrollmentStatus[] = [
  "Active",
  "Inactive",
  "Graduated",
  "Suspended",
];

interface StudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  student?: Student | null;
  mode: "add" | "edit";
}

export default function StudentModal({
  isOpen,
  onClose,
  student,
  mode,
}: StudentModalProps) {
  const { addStudent, updateStudent } = useStudents();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    studentId: "",
    dateOfBirth: "",
    gradeLevel: "Freshman" as GradeLevel,
    major: "",
    enrollmentStatus: "Active" as EnrollmentStatus,
    enrollmentDate: new Date().toISOString().split("T")[0],
  });

  useEffect(() => {
    if (mode === "edit" && student) {
      setForm({
        firstName: student.firstName,
        lastName: student.lastName,
        email: student.email,
        studentId: student.studentId,
        dateOfBirth: student.dateOfBirth,
        gradeLevel: student.gradeLevel,
        major: student.major,
        enrollmentStatus: student.enrollmentStatus,
        enrollmentDate: student.enrollmentDate,
      });
    } else {
      setForm({
        firstName: "",
        lastName: "",
        email: "",
        studentId: "",
        dateOfBirth: "",
        gradeLevel: "Freshman",
        major: "",
        enrollmentStatus: "Active",
        enrollmentDate: new Date().toISOString().split("T")[0],
      });
    }
    setErrors({});
  }, [student, mode, isOpen]);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!form.firstName.trim())
      newErrors.firstName = "First name is required";
    if (!form.lastName.trim()) newErrors.lastName = "Last name is required";
    if (!form.email.trim()) newErrors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      newErrors.email = "Invalid email format";
    if (!form.major.trim()) newErrors.major = "Major is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      if (mode === "add") {
        await addStudent({
          ...form,
          studentId: form.studentId || generateStudentId(),
        });
      } else if (student) {
        await updateStudent(student.id, form);
      }
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />
      <div
        className={cn(
          "relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto",
          "rounded-2xl border border-slate-200 bg-white shadow-2xl",
          "animate-slide-up"
        )}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <h2 className="text-xl font-bold text-slate-900">
            {mode === "add" ? "Add New Student" : "Edit Student"}
          </h2>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  First Name *
                </label>
                <input
                  type="text"
                  value={form.firstName}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, firstName: e.target.value }))
                  }
                  className={`w-full rounded-lg border px-4 py-2.5 text-slate-900 outline-none transition focus:ring-2 ${
                    errors.firstName
                      ? "border-red-300 focus:ring-red-500"
                      : "border-slate-300 focus:border-primary-500 focus:ring-primary-500"
                  }`}
                  placeholder="Tinashe"
                />
                {errors.firstName && (
                  <p className="mt-1 text-sm text-red-600">{errors.firstName}</p>
                )}
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Last Name *
                </label>
                <input
                  type="text"
                  value={form.lastName}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, lastName: e.target.value }))
                  }
                  className={`w-full rounded-lg border px-4 py-2.5 text-slate-900 outline-none transition focus:ring-2 ${
                    errors.lastName
                      ? "border-red-300 focus:ring-red-500"
                      : "border-slate-300 focus:border-primary-500 focus:ring-primary-500"
                  }`}
                  placeholder="Mapfumo"
                />
                {errors.lastName && (
                  <p className="mt-1 text-sm text-red-600">{errors.lastName}</p>
                )}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Email *
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm((f) => ({ ...f, email: e.target.value }))
                }
                className={`w-full rounded-lg border px-4 py-2.5 text-slate-900 outline-none transition focus:ring-2 ${
                  errors.email
                    ? "border-red-300 focus:ring-red-500"
                    : "border-slate-300 focus:border-primary-500 focus:ring-primary-500"
                }`}
                  placeholder="tinashe.mapfumo@students.mnb.ac.zw"
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Student ID
                </label>
                <input
                  type="text"
                  value={form.studentId}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, studentId: e.target.value }))
                  }
                  placeholder="Auto-generated if empty"
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Date of Birth
                </label>
                <input
                  type="date"
                  value={form.dateOfBirth}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, dateOfBirth: e.target.value }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Grade Level
                </label>
                <select
                  value={form.gradeLevel}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      gradeLevel: e.target.value as GradeLevel,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500"
                >
                  {GRADE_LEVELS.map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Major *
                </label>
                <input
                  type="text"
                  value={form.major}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, major: e.target.value }))
                  }
                  className={`w-full rounded-lg border px-4 py-2.5 text-slate-900 outline-none transition focus:ring-2 ${
                    errors.major
                      ? "border-red-300 focus:ring-red-500"
                      : "border-slate-300 focus:border-primary-500 focus:ring-primary-500"
                  }`}
                  placeholder="Computer Science"
                />
                {errors.major && (
                  <p className="mt-1 text-sm text-red-600">{errors.major}</p>
                )}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Enrollment Status
              </label>
                <select
                  value={form.enrollmentStatus}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      enrollmentStatus: e.target.value as EnrollmentStatus,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500"
                >
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Enrollment Date
              </label>
              <input
                type="date"
                value={form.enrollmentDate}
                onChange={(e) =>
                  setForm((f) => ({ ...f, enrollmentDate: e.target.value }))
                }
                className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          <div className="mt-8 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-5 py-2.5 font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-primary-600 px-5 py-2.5 font-medium text-white shadow-lg transition hover:bg-primary-700 hover:shadow-xl"
            >
              {mode === "add" ? "Add Student" : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
