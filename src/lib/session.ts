import { cookies } from "next/headers";
import { SESSION_COOKIE, verifyToken } from "./auth.ts";
import { hasDb } from "./db.ts";

export async function isAdmin(): Promise<boolean> {
  return verifyToken((await cookies()).get(SESSION_COOKIE)?.value);
}

// For mutating API routes: returns an error response, or null when the request may proceed.
export async function guard(): Promise<Response | null> {
  if (!(await isAdmin())) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasDb) return Response.json({ error: "DATABASE_URL is not set" }, { status: 503 });
  return null;
}
