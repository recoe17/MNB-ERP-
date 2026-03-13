"use client";

import { StudentProvider } from "@/context/StudentContext";
import Sidebar from "@/components/Sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <StudentProvider>
      <div className="min-h-screen bg-slate-50">
        <Sidebar />
        <main className="pl-64">{children}</main>
      </div>
    </StudentProvider>
  );
}
