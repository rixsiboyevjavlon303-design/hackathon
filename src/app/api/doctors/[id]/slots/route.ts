import { fail, ok, serverError } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { todayStart } from "@/lib/queue";
import { buildSlots, dateKey, isSlotPast, parseDateKey } from "@/lib/slots";
import type { NextRequest } from "next/server";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const dateParam = req.nextUrl.searchParams.get("date") ?? "";

    const date = parseDateKey(dateParam);
    if (!date) return fail("Slots: invalid date", 400);

    const today = todayStart();
    if (date < today) return fail("Slots: date is in the past", 400);

    const doctor = await prisma.doctor.findUnique({
      where: { id },
      select: { id: true, clinicId: true },
    });
    if (!doctor) return fail("Doctor not found", 404);

    const dayStart = new Date(date.getTime());
    const dayEnd = new Date(date.getTime() + 86400000);

    const schedule = await prisma.schedule.findFirst({
      where: {
        doctorId: doctor.id,
        dayOfWeek: date.getDay(),
        active: true,
      },
    });

    const allSlots = schedule
      ? buildSlots(schedule.startTime, schedule.endTime, schedule.slotDurationMinutes)
      : [];

    const booked = await prisma.queue.findMany({
      where: {
        doctorId: doctor.id,
        timeSlot: { gte: dayStart, lt: dayEnd },
      },
      select: { timeSlot: true },
    });

    const bookedSet = new Set(booked.map((b) => dateKey(b.timeSlot as Date) + " " + timeOf(b.timeSlot as Date)));
    const isToday = dateKey(today) === dateKey(new Date());

    const slots = allSlots.filter((s) => {
      if (bookedSet.has(dateParam + " " + s)) return false;
      if (isToday && isSlotPast(date, s)) return false;
      return true;
    });

    return ok({
      date: dateParam,
      doctorId: doctor.id,
      slotDurationMinutes: schedule?.slotDurationMinutes ?? 20,
      slots,
    });
  } catch (e) {
    return serverError(e);
  }
}

function timeOf(d: Date): string {
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}
