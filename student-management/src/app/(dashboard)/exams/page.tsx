"use client";

import { useState, useEffect } from "react";
import { useStudents } from "@/context/StudentContext";
import { getMarks } from "@/app/actions/marks";
import { FileText, Calendar } from "lucide-react";

export default function ExamsPage() {
  const { students } = useStudents();
  const [marks, setMarks] = useState<Array<{ id: string; studentId: string; subjectName: string; mark: number; maxMark: number; term: string }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMarks().then((m) => setMarks(m)).catch(() => setMarks([])).finally(() => setLoading(false));
  }, []);

  const examSchedule = [
    { subject: "Mathematics", date: "2024-03-15", time: "09:00" },
    { subject: "English", date: "2024-03-16", time: "09:00" },
    { subject: "Science", date: "2024-03-17", time: "09:00" },
  ];

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold text-slate-900">Examination Management</h1>
          <p className="mt-1 text-slate-600">Exam schedules and marks</p>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
              <Calendar className="h-5 w-5" /> Exam Schedule
            </h2>
            <div className="mt-4 space-y-2">
              {examSchedule.map((e, i) => (
                <div key={i} className="flex justify-between rounded-lg bg-slate-50 px-4 py-3">
                  <span className="font-medium">{e.subject}</span>
                  <span className="text-slate-600">{e.date} at {e.time}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
              <FileText className="h-5 w-5" /> Marks Entered
            </h2>
            {loading ? (
              <p className="mt-4 text-slate-500">Loading...</p>
            ) : (
              <>
                <p className="mt-2 text-slate-600">{marks.length} marks recorded</p>
                <div className="mt-4 space-y-2 max-h-64 overflow-y-auto">
                  {marks.slice(0, 10).map((m) => {
                    const student = students.find((s) => s.id === m.studentId);
                    return (
                      <div key={m.id} className="flex justify-between rounded-lg bg-slate-50 px-4 py-3 text-sm">
                        <span>{student?.firstName} {student?.lastName} - {m.subjectName}</span>
                        <span className="font-medium">{m.mark}/{m.maxMark}</span>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
