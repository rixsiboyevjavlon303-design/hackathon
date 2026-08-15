import { fail, ok, serverError } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { addScheduleSchema } from "@/lib/validations";
import { getSessionFromRequest } from "@/lib/session";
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

    const schedules = await prisma.schedule.findMany({
      where: { clinicId: user.clinicId },
      include: {
        doctor: {
          include: { user: { select: { firstName: true, lastName: true } } },
        },
      },
      orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
    });
    return ok({ schedules });
  } catch (e) {
    return serverError(e);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getSessionFromRequest(req);
    if (!user) return fail("guard.loginRequired", 401);
    if (user.role !== "CLINIC_ADMIN" && user.role !== "SUPER_ADMIN") {
      return fail("guard.notAuthorized", 403);
    }
    if (!user.clinicId) return fail("Clinic not assigned", 403);

    const body = await req.json();
    const parsed = addScheduleSchema.safeParse(body);
    if (!parsed.success) {
      return fail(parsed.error.issues[0]?.message ?? "Invalid data", 400);
    }

    const { doctorId, dayOfWeek, startTime, endTime, slotDurationMinutes } =
      parsed.data;

    const doctor = await prisma.doctor.findUnique({
      where: { id: doctorId, clinicId: user.clinicId },
    });
    if (!doctor) return fail("Doctor not found", 404);

    const schedule = await prisma.schedule.create({
      data: {
        clinicId: user.clinicId,
        doctorId,
        dayOfWeek,
        startTime,
        endTime,
        slotDurationMinutes,
      },
      include: {
        doctor: {
          include: { user: { select: { firstName: true, lastName: true } } },
        },
      },
    });

    return ok({ schedule });
  } catch (e) {
    return serverError(e);
  }
}
