import { cookies } from "next/headers";
import { addVisit, addVisitTime, allow } from "@/lib/db.ts";
import { isAdmin } from "@/lib/session.ts";
import { VISITOR_COOKIE, countsHere, ipKey, parseTime, parseVisit } from "@/lib/visits.ts";

// browsers always send Origin with these, so this only lets our own pages in
function ours(req: Request) {
  const origin = req.headers.get("origin");
  return !!origin && origin.replace(/^https?:\/\//, "") === req.headers.get("host");
}

// POST { view, path, entry, referrer, search, model, touch } -> records one page view
export async function POST(req: Request) {
  if (!ours(req)) return new Response(null, { status: 403 });
  // own visits while logged in to /admin don't count
  if (countsHere(process.env) && !(await isAdmin())) {
    const secret = process.env.DATABASE_URL!;
    const visit = parseVisit(await req.json().catch(() => null), req.headers, secret);
    if (visit && (await allow(`visit:${ipKey(req.headers, secret)}`, 300, 60))) {
      await addVisit(visit);
      if (visit.person) {
        (await cookies()).set(VISITOR_COOKIE, visit.person, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "strict",
          path: "/api/visit", // sent nowhere else
          maxAge: 60 * 60 * 24 * 365,
        });
      }
    }
  }
  return new Response(null, { status: 204 });
}

// PATCH { view, seconds } -> how long that page has been on screen so far
export async function PATCH(req: Request) {
  if (!ours(req)) return new Response(null, { status: 403 });
  const time = countsHere(process.env) && parseTime(await req.json().catch(() => null));
  if (time) await addVisitTime(time.view, time.seconds);
  return new Response(null, { status: 204 });
}
