"use client";

import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: { value: number; isPositive: boolean };
  color?: "blue" | "emerald" | "amber" | "violet";
}

const colorClasses = {
  blue: {
    bg: "bg-primary-500/10",
    icon: "text-primary-600",
    iconBg: "bg-primary-500/20",
  },
  emerald: {
    bg: "bg-emerald-500/10",
    icon: "text-emerald-600",
    iconBg: "bg-emerald-500/20",
  },
  amber: {
    bg: "bg-amber-500/10",
    icon: "text-amber-600",
    iconBg: "bg-amber-500/20",
  },
  violet: {
    bg: "bg-violet-500/10",
    icon: "text-violet-600",
    iconBg: "bg-violet-500/20",
  },
};

export default function StatsCard({
  title,
  value,
  icon: Icon,
  trend,
  color = "blue",
}: StatsCardProps) {
  const colors = colorClasses[color];

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-soft transition-all duration-300 hover:border-primary-200 hover:shadow-glow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">{value}</p>
          {trend && (
            <p
              className={`mt-1 text-sm font-medium ${
                trend.isPositive ? "text-emerald-600" : "text-red-600"
              }`}
            >
              {trend.isPositive ? "↑" : "↓"} {Math.abs(trend.value)}% from last
              month
            </p>
          )}
        </div>
        <div
          className={`flex h-14 w-14 items-center justify-center rounded-xl ${colors.iconBg} ${colors.icon} transition-transform duration-300 group-hover:scale-110`}
        >
          <Icon className="h-7 w-7" strokeWidth={2} />
        </div>
      </div>
      <div
        className={`absolute -right-8 -top-8 h-32 w-32 rounded-full opacity-20 blur-2xl ${colors.bg}`}
      />
    </div>
  );
}
