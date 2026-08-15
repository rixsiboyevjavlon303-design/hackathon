import { prisma } from "@/lib/prisma";
import { ok, serverError } from "@/lib/api";
import type { NextRequest } from "next/server";

export async function GET(req: NextRequest) {
  try {
    const params = req.nextUrl.searchParams;
    const search = params.get("search") ?? "";
    const district = params.get("district") ?? "";
    const type = params.get("type") ?? "";
    const department = params.get("department") ?? "";
    const limit = Math.min(Number(params.get("limit") ?? 50), 100);

    const where = {
      active: true,
      ...(type ? { type: type as "HOSPITAL" | "POLYCLINIC" | "PRIVATE_CLINIC" } : {}),
      ...(district ? { district } : {}),
      ...(search
        ? {
            OR: [
              { nameUz: { contains: search, mode: "insensitive" as const } },
              { nameRu: { contains: search, mode: "insensitive" as const } },
              { nameEn: { contains: search, mode: "insensitive" as const } },
              { address: { contains: search, mode: "insensitive" as const } },
              {
                departments: {
                  some: {
                    OR: [
                      { nameUz: { contains: search, mode: "insensitive" as const } },
                      { nameRu: { contains: search, mode: "insensitive" as const } },
                      { nameEn: { contains: search, mode: "insensitive" as const } },
                    ],
                  },
                },
              },
            ],
          }
        : {}),
      ...(department
        ? {
            departments: {
              some: {
                id: department,
                active: true,
              },
            },
          }
        : {}),
    };

    const clinics = await prisma.clinic.findMany({
      where,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        _count: { select: { doctors: true, services: true } },
      },
    });

    return ok({ clinics });
  } catch (e) {
    return serverError(e);
  }
}
