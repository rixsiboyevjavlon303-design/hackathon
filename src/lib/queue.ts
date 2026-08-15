import { prisma } from "./prisma";
import type { Prisma } from "@/generated/prisma/client";

export function todayStart(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

export function todayEnd(): Date {
  const d = new Date();
  d.setHours(23, 59, 59, 999);
  return d;
}

export function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function endOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

export async function getNextQueueNumber(
  clinicId: string,
  doctorId: string | null,
  date: Date = todayStart(),
  tx?: Prisma.TransactionClient
): Promise<number> {
  const client = tx ?? prisma;
  const last = await client.queue.findFirst({
    where: { clinicId, doctorId: doctorId ?? null, date },
    orderBy: { number: "desc" },
  });
  return (last?.number ?? 0) + 1;
}

export type QueueNumberScope = {
  clinicId: string;
  doctorId: string | null;
  date: Date;
};

const MAX_NUMBER_ATTEMPTS = 5;

function scopeKey(scope: QueueNumberScope): string {
  return `queue:${scope.clinicId}:${scope.doctorId ?? "general"}:${scope.date.getTime()}`;
}

export function isUniqueConstraintError(e: unknown, field: string): boolean {
  if (typeof e !== "object" || e === null) return false;
  const err = e as { code?: string; meta?: { target?: unknown } };
  if (err.code !== "P2002") return false;
  const target = err.meta?.target;
  if (Array.isArray(target)) return target.includes(field);
  if (typeof target === "string") return target.includes(field);
  return true;
}

export async function withQueueNumberLock<T>(
  scope: QueueNumberScope,
  action: (tx: Prisma.TransactionClient, number: number) => Promise<T>
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt < MAX_NUMBER_ATTEMPTS; attempt++) {
    try {
      return await prisma.$transaction(async (tx) => {
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${scopeKey(scope)}, 0))`;
        const number = await getNextQueueNumber(scope.clinicId, scope.doctorId, scope.date, tx);
        return action(tx, number);
      });
    } catch (e) {
      if (isUniqueConstraintError(e, "number")) {
        lastError = e;
        continue;
      }
      throw e;
    }
  }
  throw lastError ?? new Error("queue.numberUnavailable");
}

export const ACTIVE_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "WAITING",
  "CALLED",
  "IN_PROGRESS",
] as const;

export const CONFIRMED_STATUSES = [
  "CONFIRMED",
  "WAITING",
  "CALLED",
  "IN_PROGRESS",
] as const;

export const TERMINAL_STATUSES: string[] = ["COMPLETED", "CANCELLED", "SKIPPED"];
