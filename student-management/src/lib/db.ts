import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined };

// Recreate client if cached instance is missing new models (e.g. after schema update)
const cached = globalForPrisma.prisma;
const isComplete = cached && "announcement" in cached && typeof (cached as any).announcement?.findMany === "function";

export const prisma =
  isComplete && cached
    ? cached
    : (() => {
        const client = new PrismaClient({
          log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
        });
        if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = client;
        return client;
      })();
