import { fail, ok, serverError } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/session";
import { todayStart } from "@/lib/queue";
import { parseDateKey } from "@/lib/slot-times";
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

    const clinicId = user.clinicId;
    const doctorId = req.nextUrl.searchParams.get("doctorId") ?? "";
    const dateParam = req.nextUrl.searchParams.get("date") ?? "";
    const today = todayStart();
    const date = dateParam ? parseDateKey(dateParam) ?? today : today;

    const queues = await prisma.queue.findMany({
      where: {
        clinicId,
        date,
        ...(doctorId ? { doctorId } : {}),
      },
      include: {
        patient: { select: { firstName: true, lastName: true, phone: true } },
        doctor: {
          include: { user: { select: { firstName: true, lastName: true } } },
        },
        service: { select: { id: true, nameUz: true, nameRu: true, nameEn: true } },
      },
      orderBy: { number: "asc" },
    });

    const stats = {
      pending: queues.filter((q) => q.status === "PENDING").length,
      waiting: queues.filter(
        (q) => q.status === "CONFIRMED" || q.status === "WAITING"
      ).length,
      called: queues.filter((q) => q.status === "CALLED").length,
      inProgress: queues.filter((q) => q.status === "IN_PROGRESS").length,
      completed: queues.filter((q) => q.status === "COMPLETED").length,
      total: queues.length,
    };

    return ok({ queues, stats });
  } catch (e) {
    return serverError(e);
  }
}
