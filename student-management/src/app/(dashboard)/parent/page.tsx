"use client";

import { useState, useEffect } from "react";
import { useStudents } from "@/context/StudentContext";
import { useApp } from "@/context/AppContext";
import { getMarks } from "@/app/actions/marks";

export default function ParentPage() {
  const { students } = useStudents();
  const { subjects, payments } = useApp();
  const [marks, setMarks] = useState<Array<{ studentId: string; subjectId: string; subjectName: string; mark: number; maxMark: number }>>([]);

  useEffect(() => {
    getMarks().then((m) => setMarks(m)).catch(() => setMarks([]));
  }, []);

  const myChild = students[0];
  if (!myChild) return <div className="p-8">No child linked to your account.</div>;

  const childMarks = marks.filter((m) => m.studentId === myChild.id);
  const childPayments = payments.filter((p) => p.studentId === myChild.id);
  const totalPaid = childPayments.reduce((sum, p) => sum + p.amount, 0);

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold text-slate-900">Parent Portal</h1>
          <p className="mt-1 text-slate-600">View your child&apos;s progress and fees</p>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
          <h2 className="text-lg font-semibold text-slate-900">Child Profile</h2>
          <div className="mt-4 flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-500 text-xl font-bold text-white">
              {myChild.firstName[0]}{myChild.lastName[0]}
            </div>
            <div>
              <p className="text-xl font-bold">{myChild.firstName} {myChild.lastName}</p>
              <p className="text-slate-600">{myChild.studentId} • {myChild.major}</p>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
            <h2 className="text-lg font-semibold text-slate-900">Academic Results</h2>
            <div className="mt-4 space-y-2">
              {childMarks.map((m, i) => {
                const pct = (m.mark / m.maxMark) * 100;
                return (
                  <div key={m.studentId + m.subjectId + i} className="flex justify-between rounded-lg bg-slate-50 px-4 py-3">
                    <span>{m.subjectName}</span>
                    <span className={pct >= 50 ? "text-emerald-600" : "text-amber-600"}>
                      {m.mark}/{m.maxMark} ({pct.toFixed(0)}%)
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
            <h2 className="text-lg font-semibold text-slate-900">Fee Status</h2>
            <p className="mt-2 text-2xl font-bold text-emerald-600">Total paid: ${totalPaid}</p>
            <div className="mt-4 space-y-2">
              {childPayments.map((p) => (
                <div key={p.id} className="flex justify-between rounded-lg bg-slate-50 px-4 py-3 text-sm">
                  <span>{p.term} - {p.receiptNo}</span>
                  <span>${p.amount}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
