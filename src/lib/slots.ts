import { prisma } from "./prisma";
import { parseTime } from "./slot-times";

export {
  parseTime,
  toTimeString,
  buildSlots,
  dateKey,
  parseDateKey,
  slotDateTime,
  isSlotPast,
  nextDays,
} from "./slot-times";

export async function isSlotAvailable(
  doctorId: string,
  timeSlot: Date,
  excludeQueueId?: string
): Promise<boolean> {
  const schedule = await prisma.schedule.findFirst({
    where: { doctorId, dayOfWeek: timeSlot.getDay(), active: true },
  });
  if (!schedule) return false;

  const minutes = timeSlot.getHours() * 60 + timeSlot.getMinutes();
  const start = parseTime(schedule.startTime);
  const end = parseTime(schedule.endTime);
  if (minutes < start || minutes + schedule.slotDurationMinutes > end) return false;

  if (timeSlot.getTime() <= Date.now()) return false;

  const booked = await prisma.queue.findFirst({
    where: {
      doctorId,
      timeSlot,
      ...(excludeQueueId ? { id: { not: excludeQueueId } } : {}),
    },
  });
  return !booked;
}
