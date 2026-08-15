import { prisma } from "@/lib/prisma";
import { ok, serverError } from "@/lib/api";

export async function GET() {
  try {
    const districts = await prisma.clinic.findMany({
      where: { active: true },
      select: { district: true },
      distinct: ["district"],
      orderBy: { district: "asc" },
    });
    return ok({ districts: districts.map((d) => d.district) });
  } catch (e) {
    return serverError(e);
  }
}
