"use client";

import { useUser } from "@clerk/nextjs";
import { UserRole } from "@/types";

export function useRole(): UserRole {
  const { user } = useUser();
  const role = (user?.publicMetadata?.role as UserRole) || "parent";
  return role;
}
