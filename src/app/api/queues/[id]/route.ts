import { fail, ok, serverError } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { updateQueueSchema } from "@/lib/validations";
import { getSessionFromRequest } from "@/lib/session";
import {
  isUniqueConstraintError,
  TERMINAL_STATUSES,
  withQueueNumberLock,
} from "@/lib/queue";
import { isSlotAvailable } from "@/lib/slots";
import type { NextRequest } from "next/server";

const TRANSITIONS: Record<string, string[]> = {
  PENDING: ["CONFIRMED", "CANCELLED", "SKIPPED"],
  CONFIRMED: ["CALLED", "CANCELLED", "SKIPPED"],
  WAITING: ["CALLED", "CANCELLED", "SKIPPED"],
  CALLED: ["IN_PROGRESS", "SKIPPED", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
  SKIPPED: [],
};

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionFromRequest(req);
    if (!user) return fail("guard.loginRequired", 401);

    const { id } = await params;
    const queue = await prisma.queue.findUnique({ where: { id } });
    if (!queue) return fail("Queue not found", 404);

    const body = await req.json();
    const parsed = updateQueueSchema.safeParse(body);
    if (!parsed.success) {
      return fail(parsed.error.issues[0]?.message ?? "Invalid data", 400);
    }
    const { status, timeSlot } = parsed.data;

    const isClinicStaff =
      user.role === "CLINIC_ADMIN" ||
      user.role === "DOCTOR" ||
      user.role === "SUPER_ADMIN";
    const isOwner = user.role === "PATIENT" && queue.patientId === user.id;

    if (isClinicStaff && user.clinicId !== queue.clinicId) {
      return fail("guard.notAuthorized", 403);
    }
    if (!isClinicStaff && !isOwner) {
      return fail("guard.notAuthorized", 403);
    }

    const now = new Date();
    const data: Record<string, unknown> = {};
    let rescheduleScope: { clinicId: string; doctorId: string; date: Date } | null = null;

    if (status) {
      if (isOwner && status !== "CANCELLED") return fail("guard.notAuthorized", 403);
      if (isOwner && !["PENDING", "CONFIRMED", "WAITING"].includes(queue.status)) {
        return fail("Cannot cancel a queue that already started", 400);
      }
      const allowed = TRANSITIONS[queue.status] ?? [];
      if (!allowed.includes(status)) {
        return fail(`Invalid status transition: ${queue.status} -> ${status}`, 400);
      }
      data.status = status;
      if (status === "CALLED" && !queue.calledAt) data.calledAt = now;
      if (status === "IN_PROGRESS" && !queue.inProgressAt) data.inProgressAt = now;
      if (status === "COMPLETED" && !queue.completedAt) data.completedAt = now;
      if (status === "CANCELLED" && !queue.cancelledAt) data.cancelledAt = now;
    }

    const isTerminal = !!status && TERMINAL_STATUSES.includes(status);

    if (timeSlot && !isTerminal) {
      if (!["PENDING", "CONFIRMED", "WAITING"].includes(queue.status)) {
        return fail("Cannot reschedule a queue that already started", 400);
      }
      if (!queue.doctorId) return fail("Cannot reschedule a general queue", 400);
      const slotDate = new Date(timeSlot);
      if (Number.isNaN(slotDate.getTime())) return fail("Slots: invalid time", 400);
      const available = await isSlotAvailable(queue.doctorId, slotDate, queue.id);
      if (!available) return fail("Slots: slot not available", 409);
      const newDate = new Date(
        slotDate.getFullYear(),
        slotDate.getMonth(),
        slotDate.getDate()
      );
      data.timeSlot = slotDate;
      data.date = newDate;
      if (newDate.getTime() !== queue.date.getTime()) {
        rescheduleScope = { clinicId: queue.clinicId, doctorId: queue.doctorId, date: newDate };
      }
    }

    if (isTerminal) {
      data.timeSlot = null;
    }

    let updated;
    try {
      if (rescheduleScope) {
        updated = await withQueueNumberLock(rescheduleScope, (tx, number) => {
          data.number = number;
          return tx.queue.update({ where: { id: queue.id }, data });
        });
      } else {
        updated = await prisma.queue.update({ where: { id: queue.id }, data });
      }
    } catch (e) {
      if (isUniqueConstraintError(e, "timeSlot")) {
        return fail("Slots: slot not available", 409);
      }
      throw e;
    }

    return ok({ queue: updated });
  } catch (e) {
    return serverError(e);
  }
}
