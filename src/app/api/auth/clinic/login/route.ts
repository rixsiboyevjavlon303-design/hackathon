import { compare } from "bcryptjs";
import { fail, ok, serverError } from "@/lib/api";
import { clinicLoginSchema } from "@/lib/validations";
import { prisma } from "@/lib/prisma";
import { AUTH_COOKIE, signToken } from "@/lib/jwt";
import { authCookieOptions } from "@/lib/session";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = clinicLoginSchema.safeParse(body);
    if (!parsed.success) {
      return fail(parsed.error.issues[0]?.message ?? "Invalid data", 400);
    }

    const { email, password } = parsed.data;

    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });
    if (!user || (user.role !== "CLINIC_ADMIN" && user.role !== "DOCTOR")) {
      return fail("auth.invalidCredentials", 401);
    }

    const valid = await compare(password, user.passwordHash);
    if (!valid) return fail("auth.invalidCredentials", 401);

    const token = signToken({ userId: user.id, role: user.role });
    const res = ok({
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        email: user.email,
        clinicId: user.clinicId,
      },
    });
    res.cookies.set(AUTH_COOKIE, token, authCookieOptions());
    return res;
  } catch (e) {
    return serverError(e);
  }
}
