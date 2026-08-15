import { fail, ok, serverError } from "@/lib/api";
import { prisma } from "@/lib/prisma";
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

    const queues = await prisma.queue.findMany({
      where: { clinicId: user.clinicId },
      include: {
        patient: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            phone: true,
            birthDate: true,
          },
        },
        doctor: {
          include: { user: { select: { firstName: true, lastName: true } } },
        },
        service: { select: { id: true, nameUz: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 5000,
    });

    const grouped = new Map<
      string,
      {
        id: string;
        firstName: string;
        lastName: string;
        phone: string | null;
        birthDate: Date | null;
        totalVisits: number;
        visits: {
          id: string;
          number: number;
          status: string;
          date: Date;
          timeSlot: Date | null;
          doctor: string;
          service: string;
        }[];
      }
    >();

    for (const q of queues) {
      const p = q.patient;
      const entry = grouped.get(p.id);
      const visit = {
        id: q.id,
        number: q.number,
        status: q.status,
        date: q.date,
        timeSlot: q.timeSlot,
        doctor: q.doctor
          ? `${q.doctor.user.lastName} ${q.doctor.user.firstName}`
          : "",
        service: q.service?.nameUz ?? "",
      };
      if (entry) {
        entry.totalVisits += 1;
        entry.visits.push(visit);
      } else {
        grouped.set(p.id, {
          id: p.id,
          firstName: p.firstName,
          lastName: p.lastName,
          phone: p.phone,
          birthDate: p.birthDate,
          totalVisits: 1,
          visits: [visit],
        });
      }
    }

    const patients = Array.from(grouped.values()).sort((a, b) =>
      a.lastName.localeCompare(b.lastName)
    );

    return ok({ patients });
  } catch (e) {
    return serverError(e);
  }
}
