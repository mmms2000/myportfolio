import { cookies } from "next/headers";
import { SESSION_COOKIE, SESSION_MAX_AGE, checkPassword, makeToken } from "@/lib/auth.ts";
import { allow, hasDb } from "@/lib/db.ts";
import { ipKey } from "@/lib/visits.ts";

// POST { password } -> sets the session cookie
export async function POST(req: Request) {
  // counted before the password is looked at, so guesses sent all at once are caught too
  if (hasDb && !(await allow(`login:${ipKey(req.headers, process.env.DATABASE_URL!)}`, 10, 15))) {
    return Response.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429 });
  }
  const body = await req.json().catch(() => null);
  if (!checkPassword(body?.password)) {
    // ponytail: the limit is per address, so a long ADMIN_PASSWORD is still the real defence
    await new Promise((r) => setTimeout(r, 800));
    return Response.json({ error: "Wrong password" }, { status: 401 });
  }
  (await cookies()).set(SESSION_COOKIE, makeToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict", // cross-site requests never carry it, so no CSRF token needed
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  return Response.json({ ok: true });
}

// DELETE -> logs out
export async function DELETE() {
  (await cookies()).delete(SESSION_COOKIE);
  return Response.json({ ok: true });
}
