import { hash } from "bcryptjs";
import { fail, ok, serverError } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { addDoctorSchema } from "@/lib/validations";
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

    const doctors = await prisma.doctor.findMany({
      where: { clinicId: user.clinicId },
      include: {
        user: { select: { firstName: true, lastName: true, email: true } },
        schedules: true,
        department: true,
      },
      orderBy: { createdAt: "asc" },
    });
    return ok({ doctors });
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
    const parsed = addDoctorSchema.safeParse(body);
    if (!parsed.success) {
      return fail(parsed.error.issues[0]?.message ?? "Invalid data", 400);
    }

    const {
      firstName,
      lastName,
      email,
      password,
      specialtyUz,
      specialtyRu,
      specialtyEn,
      experience,
      room,
      departmentId,
    } = parsed.data;

    const emailLower = email.toLowerCase();
    const existing = await prisma.user.findUnique({
      where: { email: emailLower },
    });
    if (existing) return fail("auth.emailExists", 409);

    const passwordHash = await hash(password, 10);
    const doctorUser = await prisma.user.create({
      data: {
        email: emailLower,
        firstName,
        lastName,
        passwordHash,
        role: "DOCTOR",
        clinicId: user.clinicId,
      },
    });

    const doctor = await prisma.doctor.create({
      data: {
        userId: doctorUser.id,
        clinicId: user.clinicId,
        specialtyUz,
        specialtyRu,
        specialtyEn,
        experience,
        room: room || null,
        departmentId: departmentId || null,
      },
      include: {
        user: { select: { firstName: true, lastName: true, email: true } },
      },
    });

    return ok({ doctor });
  } catch (e) {
    return serverError(e);
  }
}
