import { AUTH_COOKIE } from "@/lib/jwt";
import { ok } from "@/lib/api";
import { authCookieOptions } from "@/lib/session";

export async function POST() {
  const res = ok({ message: "Logged out" });
  res.cookies.set(AUTH_COOKIE, "", authCookieOptions({ maxAge: 0 }));
  return res;
}
