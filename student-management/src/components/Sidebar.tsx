"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, LogOut } from "lucide-react";
import { SignOutButton, UserButton } from "@clerk/nextjs";
import { useRole } from "@/hooks/useRole";
import { cn } from "@/lib/utils";

export default function Sidebar() {
  const pathname = usePathname();
  const role = useRole();

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-slate-200 bg-white">
      <div className="flex h-full flex-col">
        <div className="flex h-16 items-center border-b border-slate-200 px-6">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="relative h-9 w-9 shrink-0">
              <Image
                src="/mnb-logo.jpeg"
                alt="MNB College"
                fill
                className="object-contain"
                sizes="36px"
              />
            </div>
            <span className="font-bold text-slate-900">MNB School</span>
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto p-4">
          <Link
            href="/dashboard"
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              pathname === "/dashboard"
                ? "bg-primary-50 text-primary-700"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            )}
          >
            <LayoutDashboard className="h-4 w-4 shrink-0" />
            Dashboard
          </Link>
        </nav>

        <div className="border-t border-slate-200 p-4">
          <div className="mb-2 flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2">
            <UserButton
              afterSignOutUrl="/"
              appearance={{
                elements: {
                  avatarBox: "h-8 w-8",
                },
              }}
            />
            <div className="flex-1 min-w-0">
              <span className="block text-xs font-semibold text-primary-600 capitalize truncate">{role}</span>
              <SignOutButton>
                <button className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-red-600 transition-colors">
                  <LogOut className="h-3 w-3" />
                  Sign out
                </button>
              </SignOutButton>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
