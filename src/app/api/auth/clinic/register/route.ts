import { hash } from "bcryptjs";
import { randomBytes } from "crypto";
import { fail, ok, serverError } from "@/lib/api";
import { clinicRegisterSchema } from "@/lib/validations";
import { prisma } from "@/lib/prisma";
import { AUTH_COOKIE, signToken } from "@/lib/jwt";
import { authCookieOptions } from "@/lib/session";
import { slugify } from "@/lib/utils";

function generateJoinCode() {
  return `MQ-${randomBytes(4).toString("hex").toUpperCase()}`;
}

async function uniqueSlug(name: string) {
  const base = slugify(name) || "clinic";
  let slug = base;
  for (let i = 0; i < 20; i++) {
    const exists = await prisma.clinic.findUnique({ where: { slug } });
    if (!exists) return slug;
    slug = `${base}-${randomBytes(2).toString("hex")}`;
  }
  return `${base}-${Date.now()}`;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = clinicRegisterSchema.safeParse(body);
    if (!parsed.success) {
      return fail(parsed.error.issues[0]?.message ?? "Invalid data", 400);
    }

    const {
      email,
      password,
      firstName,
      lastName,
      clinicCode,
      clinicName,
      clinicType,
      clinicDistrict,
      clinicAddress,
      clinicPhone,
    } = parsed.data;

    const normalizedEmail = email.toLowerCase();

    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });
    if (existingUser) return fail("auth.emailExists", 409);

    let clinic = null;
    if (clinicCode) {
      clinic = await prisma.clinic.findUnique({
        where: { joinCode: clinicCode.trim().toUpperCase() },
      });
      if (!clinic) return fail("auth.codeInvalid", 404);
    } else {
      if (!clinicName || !clinicDistrict || !clinicAddress || !clinicPhone) {
        return fail("common.required", 400);
      }
      const slug = await uniqueSlug(clinicName);
      clinic = await prisma.clinic.create({
        data: {
          nameUz: clinicName,
          nameRu: clinicName,
          nameEn: clinicName,
          slug,
          joinCode: generateJoinCode(),
          type: clinicType ?? "POLYCLINIC",
          district: clinicDistrict,
          address: clinicAddress,
          phone: clinicPhone,
        },
      });
    }

    const passwordHash = await hash(password, 10);
    const user = await prisma.user.create({
      data: {
        email: normalizedEmail,
        firstName,
        lastName,
        passwordHash,
        role: "CLINIC_ADMIN",
        clinicId: clinic.id,
      },
    });

    const token = signToken({ userId: user.id, role: user.role });
    const res = ok({
      user: {
        id: user.id,
        firstName,
        lastName,
        role: user.role,
        email: user.email,
        clinicId: clinic.id,
      },
      clinic: {
        id: clinic.id,
        joinCode: clinic.joinCode,
        slug: clinic.slug,
      },
    });
    res.cookies.set(AUTH_COOKIE, token, authCookieOptions());
    return res;
  } catch (e) {
    return serverError(e);
  }
}
