"use client";

import { useApp } from "@/context/AppContext";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const PERIODS = ["Period 1", "Period 2", "Period 3", "Period 4", "Period 5"];

const sampleTimetable: Record<string, string> = {
  "Monday-1": "Mathematics",
  "Monday-2": "English",
  "Tuesday-1": "Science",
  "Tuesday-2": "History",
  "Wednesday-1": "Mathematics",
  "Wednesday-2": "Geography",
  "Thursday-1": "English",
  "Thursday-2": "Computer",
  "Friday-1": "Science",
  "Friday-2": "Mathematics",
};

export default function TimetablePage() {
  const { classes } = useApp();

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <h1 className="text-2xl font-bold text-slate-900">Timetable Management</h1>
          <p className="mt-1 text-slate-600">Class schedules and lesson periods</p>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
          <h2 className="text-lg font-semibold text-slate-900">Form 1A Timetable</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[500px] border-collapse">
              <thead>
                <tr>
                  <th className="border border-slate-200 bg-slate-50 px-4 py-2 text-left text-sm font-semibold">Time</th>
                  {DAYS.map((d) => (
                    <th key={d} className="border border-slate-200 bg-slate-50 px-4 py-2 text-center text-sm font-semibold">
                      {d}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PERIODS.map((_, i) => (
                  <tr key={i}>
                    <td className="border border-slate-200 px-4 py-2 text-sm font-medium">Period {i + 1}</td>
                    {DAYS.map((d) => (
                      <td key={d} className="border border-slate-200 px-4 py-2 text-center text-sm">
                        {sampleTimetable[`${d}-${i + 1}`] || "-"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
          <h2 className="text-lg font-semibold text-slate-900">All Classes</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {classes.map((c) => (
              <span
                key={c.id}
                className="rounded-lg bg-primary-50 px-4 py-2 text-sm font-medium text-primary-700"
              >
                {c.name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
