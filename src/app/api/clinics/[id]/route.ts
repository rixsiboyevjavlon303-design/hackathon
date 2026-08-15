import { prisma } from "@/lib/prisma";
import { fail, ok, serverError } from "@/lib/api";
import type { NextRequest } from "next/server";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const clinic = await prisma.clinic.findUnique({
      where: { id },
      include: {
        doctors: {
          include: {
            user: { select: { firstName: true, lastName: true } },
            schedules: true,
          },
          orderBy: { createdAt: "asc" },
        },
        services: {
          where: { active: true },
          orderBy: { createdAt: "asc" },
        },
        schedules: {
          include: {
            doctor: {
              include: { user: { select: { firstName: true, lastName: true } } },
            },
          },
          orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
        },
      },
    });

    if (!clinic) return fail("clinic not found", 404);
    return ok({ clinic });
  } catch (e) {
    return serverError(e);
  }
}
