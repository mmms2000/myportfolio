import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { MOST, hasDb, listVisitors } from "@/lib/db.ts";
import { isAdmin } from "@/lib/session.ts";
import { TZ, type Stay, type Visitor } from "@/lib/visits.ts";
import { Dashboard, type Person } from "./Dashboard";

export const metadata: Metadata = { title: "Visitors", robots: { index: false } };
export const dynamic = "force-dynamic";

// Text is formatted here, so the browser's locale can't change it.
const names = new Intl.DisplayNames(["en"], { type: "region" });
const country = (code: string | null) => (code ? names.of(code) ?? code : "Unknown");
const time = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
const clock = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });
const dayOf = new Intl.DateTimeFormat("en-CA", { timeZone: TZ }); // YYYY-MM-DD
const longDay = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short", year: "numeric" });

const toStay = (s: Stay): Person["stays"][number] => ({
  at: Date.parse(s.at),
  time: time.format(new Date(s.at)),
  from: [s.source, s.medium, s.campaign].filter(Boolean).join(" / ") || "Already on the site",
  source: s.source && [s.source, s.medium].filter(Boolean).join(" / "),
  place: s.country ? [s.city, country(s.country)].filter(Boolean).join(", ") : "Unknown",
  country: country(s.country),
  city: s.city ? `${s.city}, ${country(s.country)}` : s.country ? `${country(s.country)}, city unknown` : "Unknown",
  device: s.device,
  browser: `${s.browser} on ${s.os}`,
  seconds: s.seconds,
  pages: s.pages.map((p) => ({ day: dayOf.format(new Date(p.at)), clock: clock.format(new Date(p.at)), path: p.path, seconds: p.seconds })),
});
const toPerson = (v: Visitor): Person => ({ id: v.id, visits: v.visits, stays: v.stays.map(toStay) });

function last90() {
  const today = Date.parse(dayOf.format(new Date()));
  return Array.from({ length: 90 }, (_, i) => new Date(today - (89 - i) * 86_400_000)).map((d) => ({ day: d.toISOString().slice(0, 10), label: longDay.format(d) }));
}

export default async function VisitorsPage() {
  if (!(await isAdmin())) redirect("/admin");
  const people = hasDb ? await listVisitors() : [];
  return (
    <div className="space-y-6">
      <Link href="/admin" className="text-sm hover:text-primary">← Projects</Link>
      {!hasDb && <p className="rounded-md border border-destructive/50 p-3 text-sm text-destructive">DATABASE_URL is not set, so visits are not being recorded.</p>}
      {people.length >= MOST && <p className="text-sm text-muted-foreground">Counting the latest {MOST.toLocaleString("en")} visitors only.</p>}
      <Dashboard people={people.map(toPerson)} calendar={last90()} />
    </div>
  );
}
