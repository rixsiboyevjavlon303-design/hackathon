import { hash } from "bcryptjs";
import { fail, normalizePhone, ok, serverError } from "@/lib/api";
import { patientRegisterSchema } from "@/lib/validations";
import { prisma } from "@/lib/prisma";
import { AUTH_COOKIE, signToken } from "@/lib/jwt";
import { authCookieOptions } from "@/lib/session";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = patientRegisterSchema.safeParse(body);
    if (!parsed.success) {
      return fail(parsed.error.issues[0]?.message ?? "Invalid data", 400);
    }

    const { phone, firstName, lastName, password } = parsed.data;
    const normalized = normalizePhone(phone);

    const existing = await prisma.user.findUnique({
      where: { phone: normalized },
    });
    if (existing) return fail("auth.phoneExists", 409);

    const passwordHash = await hash(password, 10);
    const user = await prisma.user.create({
      data: {
        phone: normalized,
        firstName,
        lastName,
        passwordHash,
        role: "PATIENT",
      },
    });

    const token = signToken({ userId: user.id, role: user.role });
    const res = ok({
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        phone: user.phone,
      },
    });
    res.cookies.set(AUTH_COOKIE, token, authCookieOptions());
    return res;
  } catch (e) {
    return serverError(e);
  }
}
