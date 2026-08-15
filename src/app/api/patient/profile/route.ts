import { fail, ok, serverError } from "@/lib/api";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/session";
import { z } from "zod";
import type { NextRequest } from "next/server";

const profileSchema = z.object({
  firstName: z.string().min(1, { error: "common.required" }),
  lastName: z.string().min(1, { error: "common.required" }),
  birthDate: z.string().optional().or(z.literal("")),
});

export async function GET(req: NextRequest) {
  try {
    const user = await getSessionFromRequest(req);
    if (!user) return fail("guard.loginRequired", 401);
    if (user.role !== "PATIENT") return fail("guard.notAuthorized", 403);

    const patient = await prisma.user.findUnique({
      where: { id: user.id },
      select: {
        id: true,
        phone: true,
        firstName: true,
        lastName: true,
        birthDate: true,
        language: true,
      },
    });
    return ok({ profile: patient });
  } catch (e) {
    return serverError(e);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await getSessionFromRequest(req);
    if (!user) return fail("guard.loginRequired", 401);
    if (user.role !== "PATIENT") return fail("guard.notAuthorized", 403);

    const body = await req.json();
    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) {
      return fail(parsed.error.issues[0]?.message ?? "Invalid data", 400);
    }

    const { firstName, lastName, birthDate } = parsed.data;
    const birth = birthDate ? new Date(birthDate) : null;
    if (birth && Number.isNaN(birth.getTime())) return fail("Invalid birth date", 400);

    const profile = await prisma.user.update({
      where: { id: user.id },
      data: { firstName, lastName, birthDate: birth },
      select: {
        id: true,
        phone: true,
        firstName: true,
        lastName: true,
        birthDate: true,
        language: true,
      },
    });

    return ok({ profile });
  } catch (e) {
    return serverError(e);
  }
}
