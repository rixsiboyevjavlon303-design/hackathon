import { fail, ok, serverError } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { createQueueSchema } from "@/lib/validations";
import { getSessionFromRequest } from "@/lib/session";
import {
  ACTIVE_STATUSES,
  isUniqueConstraintError,
  todayStart,
  withQueueNumberLock,
} from "@/lib/queue";
import { isSlotAvailable } from "@/lib/slots";
import type { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionFromRequest(req);
    if (!user) return fail("guard.loginRequired", 401);
    if (user.role !== "PATIENT") return fail("guard.notAuthorized", 403);

    const body = await req.json();
    const parsed = createQueueSchema.safeParse(body);
    if (!parsed.success) {
      return fail(parsed.error.issues[0]?.message ?? "Invalid data", 400);
    }

    const { clinicId, doctorId, serviceId, timeSlot, note } = parsed.data;

    const clinic = await prisma.clinic.findUnique({
      where: { id: clinicId, active: true },
    });
    if (!clinic) return fail("Clinic not found", 404);

    let doctor = null;
    if (doctorId) {
      doctor = await prisma.doctor.findUnique({
        where: { id: doctorId, clinicId },
        include: { user: true },
      });
      if (!doctor) return fail("Doctor not found", 404);
    }

    let slotDate: Date | null = null;
    if (timeSlot) {
      slotDate = new Date(timeSlot);
      if (Number.isNaN(slotDate.getTime())) return fail("Slots: invalid time", 400);
      if (!doctorId) return fail("Slots: doctor required for time slot", 400);
      const available = await isSlotAvailable(doctorId, slotDate);
      if (!available) return fail("Slots: slot not available", 409);
    } else if (doctorId) {
      return fail("Slots: time slot required", 400);
    }

    const active = await prisma.queue.findFirst({
      where: {
        patientId: user.id,
        status: { in: [...ACTIVE_STATUSES] },
      },
    });
    if (active) return fail("You already have an active queue", 409);

    const date = slotDate
      ? new Date(slotDate.getFullYear(), slotDate.getMonth(), slotDate.getDate())
      : todayStart();

    let queue;
    try {
      queue = await withQueueNumberLock(
        { clinicId, doctorId: doctorId ?? null, date },
        (tx, number) =>
          tx.queue.create({
            data: {
              number,
              status: "PENDING",
              source: "ONLINE",
              date,
              timeSlot: slotDate,
              patientId: user.id,
              clinicId,
              doctorId: doctorId || null,
              serviceId: serviceId || null,
              note: note || null,
              window: doctor?.room ?? null,
            },
            include: {
              clinic: { select: { id: true, nameUz: true } },
              doctor: {
                include: { user: { select: { firstName: true, lastName: true } } },
              },
              service: true,
            },
          })
      );
    } catch (e) {
      if (isUniqueConstraintError(e, "timeSlot")) {
        return fail("Slots: slot not available", 409);
      }
      throw e;
    }

    return ok({ queue });
  } catch (e) {
    return serverError(e);
  }
}
