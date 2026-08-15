import { fail, ok, serverError } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/session";
import { z } from "zod";
import type { NextRequest } from "next/server";

const addDepartmentSchema = z.object({
  nameUz: z.string().min(1),
  nameRu: z.string().min(1),
  nameEn: z.string().min(1),
});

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

    const departments = await prisma.department.findMany({
      where: { clinicId: user.clinicId },
      orderBy: { nameUz: "asc" },
    });
    return ok({ departments });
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
    const parsed = addDepartmentSchema.safeParse(body);
    if (!parsed.success) {
      return fail(parsed.error.issues[0]?.message ?? "Invalid data", 400);
    }

    const department = await prisma.department.create({
      data: { clinicId: user.clinicId, ...parsed.data },
    });
    return ok({ department });
  } catch (e) {
    return serverError(e);
  }
}
