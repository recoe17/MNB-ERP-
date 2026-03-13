"use client";

import { useMemo } from "react";
import { Users, GraduationCap, Activity, BookOpen } from "lucide-react";
import { useStudents } from "@/context/StudentContext";
import StatsCard from "@/components/StatsCard";
import StudentTable from "@/components/StudentTable";

export default function StudentsPage() {
  const { students } = useStudents();
  const stats = useMemo(() => {
    const activeCount = students.filter((s) => s.enrollmentStatus === "Active").length;
    return {
      total: students.length,
      active: activeCount,
      totalMajors: new Set(students.map((s) => s.major)).size,
    };
  }, [students]);

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold text-slate-900">Student Directory</h1>
          <p className="mt-1 text-slate-600">Manage and track student records</p>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard title="Total Students" value={stats.total} icon={Users} color="blue" />
          <StatsCard title="Active" value={stats.active} icon={Activity} color="emerald" />
          <StatsCard title="Programs" value={stats.totalMajors} icon={BookOpen} color="violet" />
        </div>
        <section>
          <div className="mb-4 flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-primary-600" />
            <h2 className="text-lg font-semibold text-slate-900">All Students</h2>
          </div>
          <StudentTable />
        </section>
      </div>
    </div>
  );
}
