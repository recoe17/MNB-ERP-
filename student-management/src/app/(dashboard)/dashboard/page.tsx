"use client";

import Link from "next/link";
import { Users, GraduationCap, BookOpen, ExternalLink, Shield, FileText, Calendar, Wallet } from "lucide-react";
import { useUser } from "@clerk/nextjs";
import { useRole } from "@/hooks/useRole";

type ModuleTheme = "violet" | "emerald";

const MODULE_CARDS: Array<{
  href: string;
  label: string;
  icon: typeof Shield;
  roles: string[];
  description: string;
  moduleType: string;
  theme: ModuleTheme;
}> = [
  { href: "/admin", label: "Administration", icon: Shield, roles: ["admin"], description: "Manage campuses, classes, and teachers", moduleType: "Core Module", theme: "violet" },
  { href: "/students", label: "Students", icon: Users, roles: ["admin", "finance", "teacher"], description: "Register and manage students", moduleType: "Core Module", theme: "violet" },
  { href: "/finance", label: "Finance", icon: Wallet, roles: ["admin", "finance", "cashier", "bursar"], description: "Manage financial transactions and reports", moduleType: "Finance Module", theme: "emerald" },
  { href: "/teacher", label: "Teacher Portal", icon: BookOpen, roles: ["teacher", "admin"], description: "Classes, attendance, marks", moduleType: "Core Module", theme: "violet" },
  { href: "/parent", label: "Parent Portal", icon: GraduationCap, roles: ["parent"], description: "View child progress", moduleType: "Core Module", theme: "violet" },
  { href: "/exams", label: "Examinations", icon: FileText, roles: ["admin", "teacher"], description: "Manage exams and results", moduleType: "Core Module", theme: "violet" },
  { href: "/reports", label: "Reports", icon: FileText, roles: ["admin", "teacher", "finance", "cashier", "bursar"], description: "Export reports and analytics", moduleType: "Core Module", theme: "emerald" },
  { href: "/timetable", label: "Timetable", icon: Calendar, roles: ["admin", "teacher"], description: "View class schedules", moduleType: "Core Module", theme: "violet" },
];

export default function DashboardPage() {
  const { user } = useUser();
  const role = useRole();
  const visibleModules = MODULE_CARDS.filter((m) => m.roles.includes(role));

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-primary-50/30">
      <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Welcome back, {user?.firstName ?? user?.emailAddresses[0]?.emailAddress?.split("@")[0] ?? "User"}
              </h1>
              <p className="mt-1 text-slate-600">
                {role === "admin" && "Manage your school from the dashboard"}
                {role === "teacher" && "View your classes and student performance"}
                {role === "parent" && "Monitor your child's progress"}
                {role === "finance" && "Track fees and payments"}
                {role === "cashier" && "Record payments and daily transactions"}
                {role === "bursar" && "View receivables and financial summary"}
              </p>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2">
              <div className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
              <span className="text-sm font-medium text-emerald-700">MNB School Management System</span>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {visibleModules.map((module) => {
            const Icon = module.icon;
            const roleCount = module.roles.length;
            const isViolet = module.theme === "violet";
            const iconBg = isViolet ? "bg-violet-500" : "bg-emerald-500";
            const badgeBg = isViolet ? "bg-violet-500" : "bg-emerald-500";
            const buttonGradient = isViolet
              ? "from-blue-500 to-violet-600 hover:from-blue-600 hover:to-violet-700"
              : "from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700";
            return (
              <div
                key={module.href}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
              >
                <div className="flex items-start gap-4">
                  <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${iconBg} text-white`}>
                    <Icon className="h-6 w-6" strokeWidth={2} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-xl font-bold text-slate-900">{module.label}</h3>
                    <p className="text-sm text-slate-500">{module.moduleType}</p>
                  </div>
                </div>
                <p className="mt-4 text-sm text-slate-600">{module.description}</p>
                <div className="mt-5">
                  <p className="mb-2 text-sm font-medium text-slate-900">Authorized Users</p>
                  <div className="flex items-center gap-3">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-emerald-500"
                        style={{ width: `${Math.min((roleCount / 6) * 100, 100)}%` }}
                      />
                    </div>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold text-white ${badgeBg}`}>
                      {roleCount}
                    </span>
                  </div>
                </div>
                <Link
                  href={module.href}
                  className={`mt-6 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 font-semibold text-white shadow-sm transition-all bg-gradient-to-r ${buttonGradient}`}
                >
                  Open {module.label}
                  <ExternalLink className="h-4 w-4" />
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
