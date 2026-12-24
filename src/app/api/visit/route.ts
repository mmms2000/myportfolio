import { addVisit } from "@/lib/db.ts";
import { isAdmin } from "@/lib/session.ts";
import { countsHere, parseVisit } from "@/lib/visits.ts";

// POST { path, entry, referrer, search, model, touch } -> records one page view
export async function POST(req: Request) {
  // browsers always send Origin with a POST, so this only lets our own pages in
  const origin = req.headers.get("origin");
  if (!origin || origin.replace(/^https?:\/\//, "") !== req.headers.get("host")) return new Response(null, { status: 403 });
  // own visits while logged in to /admin don't count
  if (countsHere(process.env) && !(await isAdmin())) {
    const visit = parseVisit(await req.json().catch(() => null), req.headers, process.env.DATABASE_URL!);
    if (visit) await addVisit(visit);
  }
  return new Response(null, { status: 204 });
}
