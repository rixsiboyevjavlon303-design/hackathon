import { fail, ok, serverError } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/session";
import { todayStart, startOfDay } from "@/lib/queue";
import type { NextRequest } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionFromRequest(req);
    if (!user) return fail("guard.loginRequired", 401);
    if (
      user.role !== "CLINIC_ADMIN" &&
      user.role !== "DOCTOR" &&
      user.role !== "SUPER_ADMIN"
    ) {
      return fail("guard.notAuthorized", 403);
    }
    if (!user.clinicId) return fail("Clinic not assigned", 403);

    const today = todayStart();
    const weekStart = startOfDay(new Date(Date.now() - 6 * 86400000));

    const [todayQueues, weekQueues, doctors, pending, waiting, called, inProgress, completed] =
      await Promise.all([
        prisma.queue.count({
          where: { clinicId: user.clinicId, date: today },
        }),
        prisma.queue.count({
          where: {
            clinicId: user.clinicId,
            date: { gte: weekStart, lte: today },
          },
        }),
        prisma.doctor.count({ where: { clinicId: user.clinicId } }),
        prisma.queue.count({
          where: { clinicId: user.clinicId, date: today, status: "PENDING" },
        }),
        prisma.queue.count({
          where: {
            clinicId: user.clinicId,
            date: today,
            status: { in: ["CONFIRMED", "WAITING"] },
          },
        }),
        prisma.queue.count({
          where: { clinicId: user.clinicId, date: today, status: "CALLED" },
        }),
        prisma.queue.count({
          where: { clinicId: user.clinicId, date: today, status: "IN_PROGRESS" },
        }),
        prisma.queue.count({
          where: { clinicId: user.clinicId, date: today, status: "COMPLETED" },
        }),
      ]);

    return ok({
      stats: {
        today: todayQueues,
        week: weekQueues,
        doctors,
        pending,
        waiting,
        called,
        inProgress,
        completed,
      },
    });
  } catch (e) {
    return serverError(e);
  }
}
