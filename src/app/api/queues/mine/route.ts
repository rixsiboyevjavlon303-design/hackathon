import { fail, ok, serverError } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/session";
import { ACTIVE_STATUSES } from "@/lib/queue";
import type { NextRequest } from "next/server";

const queueInclude = {
  clinic: {
    select: { id: true, nameUz: true, nameRu: true, nameEn: true, slug: true },
  },
  doctor: {
    include: { user: { select: { firstName: true, lastName: true } } },
  },
  service: true,
} as const;

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionFromRequest(req);
    if (!user) return fail("guard.loginRequired", 401);
    if (user.role !== "PATIENT") return fail("guard.notAuthorized", 403);

    const activeQueue = await prisma.queue.findFirst({
      where: {
        patientId: user.id,
        status: { in: [...ACTIVE_STATUSES] },
      },
      include: queueInclude,
      orderBy: { createdAt: "desc" },
    });

    let peopleAhead = 0;
    if (activeQueue) {
      peopleAhead = await prisma.queue.count({
        where: {
          clinicId: activeQueue.clinicId,
          doctorId: activeQueue.doctorId,
          date: activeQueue.date,
          status: { in: ["CONFIRMED", "WAITING", "CALLED"] },
          number: { lt: activeQueue.number },
        },
      });
    }

    const queues = await prisma.queue.findMany({
      where: { patientId: user.id },
      include: queueInclude,
      orderBy: { createdAt: "desc" },
      take: 30,
    });

    return ok({
      activeQueue: activeQueue ? { ...activeQueue, peopleAhead } : null,
      queues,
    });
  } catch (e) {
    return serverError(e);
  }
}
