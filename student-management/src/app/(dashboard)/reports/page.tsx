"use client";

import { useMemo } from "react";
import { useStudents } from "@/context/StudentContext";
import { useApp } from "@/context/AppContext";
import { exportStudentsToExcel, exportPaymentsToExcel } from "@/lib/export";
import { FileText, Users, Download } from "lucide-react";

export default function ReportsPage() {
  const { students } = useStudents();
  const { payments } = useApp();

  const stats = useMemo(() => {
    const totalFees = payments.reduce((s, p) => s + p.amount, 0);
    return { totalFees };
  }, [students, payments]);

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold text-slate-900">Reports & Analytics</h1>
          <p className="mt-1 text-slate-600">Performance, attendance and financial reports</p>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100 text-primary-600">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">{students.length}</p>
                <p className="text-sm text-slate-500">Total students</p>
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                <FileText className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-900">${stats.totalFees}</p>
                <p className="text-sm text-slate-500">Fees collected</p>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
          <h2 className="text-lg font-semibold text-slate-900">Export Reports</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <button onClick={() => exportStudentsToExcel(students)} className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3 text-left transition hover:bg-slate-100">
              <span>Student report (Excel)</span>
              <Download className="h-4 w-4 text-slate-500" />
            </button>
            <button onClick={() => exportPaymentsToExcel(payments)} className="flex items-center justify-between rounded-lg bg-slate-50 px-4 py-3 text-left transition hover:bg-slate-100">
              <span>Payments report (Excel)</span>
              <Download className="h-4 w-4 text-slate-500" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
