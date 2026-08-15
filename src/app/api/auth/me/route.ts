import { getSessionFromRequest } from "@/lib/session";
import { fail, ok } from "@/lib/api";
import type { NextRequest } from "next/server";

export async function GET(req: NextRequest) {
  const user = await getSessionFromRequest(req);
  if (!user) return fail("guard.loginRequired", 401);
  return ok({ user });
}
