import { compare } from "bcryptjs";
import { fail, normalizePhone, ok, serverError } from "@/lib/api";
import { patientLoginSchema } from "@/lib/validations";
import { prisma } from "@/lib/prisma";
import { AUTH_COOKIE, signToken } from "@/lib/jwt";
import { authCookieOptions } from "@/lib/session";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = patientLoginSchema.safeParse(body);
    if (!parsed.success) {
      return fail(parsed.error.issues[0]?.message ?? "Invalid data", 400);
    }

    const { phone, password } = parsed.data;
    const normalized = normalizePhone(phone);

    const user = await prisma.user.findUnique({
      where: { phone: normalized },
    });
    if (!user || user.role !== "PATIENT") return fail("auth.invalidCredentials", 401);

    const valid = await compare(password, user.passwordHash);
    if (!valid) return fail("auth.invalidCredentials", 401);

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
