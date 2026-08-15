import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { AUTH_COOKIE, TOKEN_MAX_AGE, verifyToken } from "./jwt";
import { prisma } from "./prisma";

export type SessionUser = {
  id: string;
  phone: string | null;
  email: string | null;
  firstName: string;
  lastName: string;
  role: string;
  language: string;
  clinicId: string | null;
  clinic: { id: string; nameUz: string; slug: string } | null;
  doctor: { id: string } | null;
};

type UserRecord = {
  id: string;
  phone: string | null;
  email: string | null;
  firstName: string;
  lastName: string;
  role: string;
  language: string;
  clinicId: string | null;
  clinic: { id: string; nameUz: string; slug: string } | null;
  doctor: { id: string } | null;
};

function serializeUser(user: UserRecord | null): SessionUser | null {
  if (!user) return null;
  return {
    id: user.id,
    phone: user.phone,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role,
    language: user.language,
    clinicId: user.clinicId,
    clinic: user.clinic
      ? { id: user.clinic.id, nameUz: user.clinic.nameUz, slug: user.clinic.slug }
      : null,
    doctor: user.doctor ? { id: user.doctor.id } : null,
  };
}

export async function getSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE)?.value;
  if (!token) return null;

  const payload = verifyToken(token);
  if (!payload) return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    include: { clinic: true, doctor: true },
  });

  return serializeUser(user);
}

export async function getSessionFromRequest(req: NextRequest) {
  const token = req.cookies.get(AUTH_COOKIE)?.value;
  if (!token) return null;

  const payload = verifyToken(token);
  if (!payload) return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    include: { clinic: true, doctor: true },
  });

  return serializeUser(user);
}

export function authCookieOptions(extra?: Record<string, unknown>) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: TOKEN_MAX_AGE,
    ...extra,
  };
}

export function requireRole(user: SessionUser | null, roles: string[]) {
  return !!user && roles.includes(user.role);
}
