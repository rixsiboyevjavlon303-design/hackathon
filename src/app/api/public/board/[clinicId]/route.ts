import { fail, ok, serverError } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { todayStart } from "@/lib/queue";
import type { NextRequest } from "next/server";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ clinicId: string }> }
) {
  try {
    const { clinicId } = await params;
    const clinic = await prisma.clinic.findUnique({
      where: { id: clinicId },
      select: { id: true, nameUz: true, nameRu: true, nameEn: true, slug: true },
    });
    if (!clinic) return fail("Clinic not found", 404);

    const date = todayStart();
    const queues = await prisma.queue.findMany({
      where: {
        clinicId,
        date,
        status: { in: ["CONFIRMED", "WAITING", "CALLED", "IN_PROGRESS"] },
      },
      include: {
        doctor: {
          include: { user: { select: { firstName: true, lastName: true } } },
        },
      },
      orderBy: { number: "asc" },
    });

    const nowServing = queues.filter(
      (q) => q.status === "IN_PROGRESS" || q.status === "CALLED"
    );
    const waiting = queues.filter(
      (q) => q.status === "CONFIRMED" || q.status === "WAITING"
    );

    return ok({ clinic, nowServing, waiting });
  } catch (e) {
    return serverError(e);
  }
}
