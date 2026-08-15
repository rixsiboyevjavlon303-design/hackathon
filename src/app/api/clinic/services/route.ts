import { fail, ok, serverError } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { addServiceSchema } from "@/lib/validations";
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

    const services = await prisma.service.findMany({
      where: { clinicId: user.clinicId },
      include: {
        doctor: { include: { user: { select: { firstName: true, lastName: true } } } },
      },
      orderBy: { createdAt: "asc" },
    });
    return ok({ services });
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
    const parsed = addServiceSchema.safeParse(body);
    if (!parsed.success) {
      return fail(parsed.error.issues[0]?.message ?? "Invalid data", 400);
    }

    const { nameUz, nameRu, nameEn, duration, price, doctorId } = parsed.data;

    if (doctorId) {
      const doctor = await prisma.doctor.findUnique({
        where: { id: doctorId, clinicId: user.clinicId },
      });
      if (!doctor) return fail("Doctor not found", 404);
    }

    const service = await prisma.service.create({
      data: {
        clinicId: user.clinicId,
        doctorId: doctorId || null,
        nameUz,
        nameRu,
        nameEn,
        duration,
        price: price || null,
      },
      include: {
        doctor: { include: { user: { select: { firstName: true, lastName: true } } } },
      },
    });

    return ok({ service });
  } catch (e) {
    return serverError(e);
  }
}
