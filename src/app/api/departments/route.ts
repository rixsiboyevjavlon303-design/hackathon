import { ok, serverError } from "@/lib/api";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const departments = await prisma.department.findMany({
      where: { active: true },
      select: {
        id: true,
        clinicId: true,
        nameUz: true,
        nameRu: true,
        nameEn: true,
      },
      orderBy: { nameUz: "asc" },
    });
    return ok({ departments });
  } catch (e) {
    return serverError(e);
  }
}
