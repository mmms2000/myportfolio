import { cookies } from "next/headers";
import { SESSION_COOKIE, SESSION_MAX_AGE, checkPassword, makeToken } from "@/lib/auth.ts";

// POST { password } -> sets the session cookie
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!checkPassword(body?.password)) {
    // ponytail: a fixed delay slows serial guessing only - the real defence is a long ADMIN_PASSWORD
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
