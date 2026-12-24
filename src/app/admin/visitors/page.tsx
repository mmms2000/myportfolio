import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { hasDb, visitStats } from "@/lib/db.ts";
import { isAdmin } from "@/lib/session.ts";
import { TZ, duration, type Stay, type Visitor } from "@/lib/visits.ts";
import { VisitorTable, type Row } from "./VisitorTable";

export const metadata: Metadata = { title: "Visitors", robots: { index: false } };
export const dynamic = "force-dynamic";

const RANGES = [7, 30, 90];
const names = new Intl.DisplayNames(["en"], { type: "region" });
const country = (code: string | null) => (code ? names.of(code) ?? code : "Unknown");
const time = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
const clock = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });
const dayOf = new Intl.DateTimeFormat("en-CA", { timeZone: TZ }); // YYYY-MM-DD, like the database
const longDay = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short", year: "numeric" });
const onDay = (s: Stay, day: string) => s.pages.some((p) => dayOf.format(new Date(p.at)) === day);
const card = "bg-card rounded-lg shadow-xs p-5";

export default async function VisitorsPage({ searchParams }: { searchParams: Promise<{ days?: string; day?: string | string[] }> }) {
  if (!(await isAdmin())) redirect("/admin");
  const { days: d, day } = await searchParams;
  const asked = Number(d);
  const days = RANGES.includes(asked) ? asked : 30;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Visitors</h1>
        <div className="flex items-center gap-4 text-sm">
          <Link href="/admin" className="hover:text-primary">← Projects</Link>
          <nav aria-label="Period" className="flex gap-1">
            {RANGES.map((d) => (
              <Link key={d} href={`?days=${d}`} aria-current={d === days ? "page" : undefined}
                className="rounded-full border border-input px-3 py-1 hover:border-primary aria-[current=page]:bg-secondary aria-[current=page]:font-semibold">
                {d} days
              </Link>
            ))}
          </nav>
        </div>
      </div>
      {hasDb ? <Stats days={days} day={typeof day === "string" ? day : null} /> : (
        <p className="rounded-md border border-destructive/50 p-3 text-sm text-destructive">DATABASE_URL is not set, so visits are not being recorded.</p>
      )}
    </div>
  );
}

const fromOf = (s: Stay) => [s.source, s.medium, s.campaign].filter(Boolean).join(" / ") || "Already on the site";
const placeOf = (v: Visitor) => (v.country ? [v.city, country(v.country)].filter(Boolean).join(", ") : "Unknown");

// The columns describe the latest visit, or everything on the chosen day.
const toRow = (v: Visitor, day: string | null): Row => {
  const stays = day ? v.stays.filter((s) => onDay(s, day)) : v.stays, shown = day ? stays : stays.slice(0, 1);
  const timed = shown.filter((s) => s.seconds !== null);
  return {
    id: v.id,
    last: time.format(new Date(stays[0].at)),
    first: time.format(v.first),
    from: fromOf(stays[0]),
    place: placeOf(v),
    device: v.device,
    browser: `${v.browser} on ${v.os}`,
    visits: v.visits,
    views: shown.reduce((n, s) => n + s.views, 0),
    spent: duration(timed.length ? timed.reduce((n, s) => n + s.seconds!, 0) : null),
    stays: stays.slice(0, 4).map((s) => ({
      time: time.format(new Date(s.at)),
      from: fromOf(s),
      spent: duration(s.seconds),
      views: s.views,
      pages: s.pages.slice(0, 5).map((p) => ({ time: clock.format(new Date(p.at)), path: p.path, spent: duration(p.seconds) })),
    })),
  };
};

async function Stats({ days, day }: { days: number; day: string | null }) {
  const { total, daily, sources, countries, cities, devices, browsers, pages, people } = await visitStats(days, day);
  const at = daily.findIndex((d) => d.day === day), picked = daily[at];
  if (day && !picked) redirect(`?days=${days}`);
  const link = (d?: string) => ({ href: d ? `?days=${days}&day=${d}` : `?days=${days}`, scroll: false, prefetch: false });
  const back = people.filter((v) => v.visits > 1).length; // ponytail: counts the latest 500 people
  const visits = people.flatMap((v) => v.stays.map((s, i) => ({ v, s, nth: v.visits - i, on: new Set(s.pages.map((p) => dayOf.format(new Date(p.at)))) })));
  const top = Math.max(1, ...daily.map((d) => d.visitors));
  const latest = (v: Visitor) => Date.parse(v.stays.find((s) => onDay(s, day!))?.at ?? "");
  const seen = day ? people.filter(latest).sort((a, b) => latest(b) - latest(a)) : people;
  const list = (
    <section className={card}>
      <h2 className="font-semibold">{day ? "Visitors that day" : "Latest visitors"}</h2>
      <p className="mb-3 text-sm text-muted-foreground">Point at or tap a row to see {day ? "what they did that day" : "their latest visits"}: when, how long and which pages.</p>
      {seen.length ? <VisitorTable key={day} rows={seen.slice(0, 50).map((v) => toRow(v, day))} /> : <p className="text-sm text-muted-foreground">No visits {day ? "that day" : "yet"}.</p>}
    </section>
  );
  return (
    <>
      <dl className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {([["Visitors", total.visitors, "different browsers"], ["Came back", back, "visited more than once"], ["Page views", total.views, "every page opened"]] as const).map(([label, n, note]) => (
          <div key={label} className={card}>
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="text-4xl font-bold">{n.toLocaleString("en")}</dd>
            <dd className="text-xs text-muted-foreground">{note}</dd>
          </div>
        ))}
      </dl>

      <section className={card}>
        <h2 className="font-semibold">Visitors per day</h2>
        <p className="mb-4 text-sm text-muted-foreground">Press a bar to see that day below.</p>
        <div className="relative flex h-40 items-stretch gap-[2px] border-b">
          <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 border-t text-xs text-muted-foreground">{top}</span>
          {daily.map((d, i) => (
            <Link key={d.day} {...link(d.day === day ? undefined : d.day)} aria-current={d.day === day ? "date" : undefined}
              aria-label={`${d.day}: ${d.visitors} visitors, ${d.views} page views`}
              className="group flex min-w-0 flex-1 items-end justify-center rounded-t active:bg-secondary aria-[current=date]:bg-secondary">
              <div className={`w-full max-w-6 rounded-t bg-primary group-hover:opacity-75 ${day && d.day !== day ? "opacity-40" : ""}`} style={{ height: `${(d.visitors / top) * 100}%` }} />
              <DayCard day={d} visits={visits.filter((x) => x.on.has(d.day))} left={i < daily.length / 2} at={(i + 0.5) / daily.length} />
            </Link>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-xs text-muted-foreground" aria-hidden>
          <span>{daily[0]?.day}</span>
          <span>{daily.at(-1)?.day}</span>
        </div>
        <details className="mt-3 text-sm">
          <summary className="cursor-pointer text-muted-foreground hover:text-foreground">Show as table</summary>
          <table className="mt-2 w-full text-left tabular-nums">
            <thead><tr className="text-muted-foreground"><th>Day</th><th>Visitors</th><th>Page views</th></tr></thead>
            <tbody>{daily.toReversed().map((d) => <tr key={d.day} className="border-t"><td className="py-1"><Link {...link(d.day)} className="underline-offset-4 hover:underline">{d.day}</Link></td><td>{d.visitors}</td><td>{d.views}</td></tr>)}</tbody>
          </table>
        </details>
      </section>

      {picked && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold">
            {longDay.format(new Date(picked.day))}{" "}
            <span className="text-sm font-normal text-muted-foreground">{picked.visitors} {picked.visitors === 1 ? "visitor" : "visitors"} · {picked.views} page {picked.views === 1 ? "view" : "views"}</span>
          </h2>
          <nav aria-label="Day" className="flex gap-1 text-sm [&>a]:rounded-full [&>a]:border [&>a]:border-input [&>a]:px-3 [&>a]:py-1 [&>a:hover]:border-primary">
            {at > 0 && <Link {...link(daily[at - 1].day)} aria-label="Previous day">←</Link>}
            {at < daily.length - 1 && <Link {...link(daily[at + 1].day)} aria-label="Next day">→</Link>}
            <Link {...link()}>All {days} days</Link>
          </nav>
        </div>
      )}
      {day && list}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Top title="Came from" rows={sources.map((r) => ({ name: [r.a, r.b].filter(Boolean).join(" / "), n: r.n }))} />
        <Top title="Device" rows={devices.map((r) => ({ name: r.a ?? "Unknown", n: r.n }))} />
        <Top title="Country" rows={countries.map((r) => ({ name: country(r.a), n: r.n }))} />
        <Top title="City" rows={cities.map((r) => ({ name: r.a ? `${r.a}, ${country(r.b)}` : r.b ? `${country(r.b)}, city unknown` : "Unknown", n: r.n }))} />
        <Top title="Browser" rows={browsers.map((r) => ({ name: `${r.a} on ${r.b}`, n: r.n }))} />
        <Top title="Page" rows={pages.map((r) => ({ name: r.a ?? "/", n: r.n }))} />
      </div>

      {!day && list}
    </>
  );
}

const LISTED = 6;

// Beside the hovered bar on wide screens, across the chart on narrow ones. Phones have no hover; pressing the bar shows the same below.
function DayCard({ day, visits, left, at }: {
  day: { day: string; visitors: number; views: number }; visits: { v: Visitor; s: Stay; nth: number }[]; left: boolean; at: number;
}) {
  const side = left ? { "--l": `calc(${at * 100}% + 1.25rem)`, "--r": "auto" } : { "--l": "auto", "--r": `calc(${(1 - at) * 100}% + 1.25rem)` };
  return (
    <div style={side as React.CSSProperties}
      className="pointer-events-none absolute inset-x-0 top-2 z-10 hidden rounded-md border bg-background p-3 text-xs shadow-lg group-hover:block md:left-[var(--l)] md:right-[var(--r)] md:w-96">
      <p><b>{day.visitors}</b> visitors · {day.views} views <span className="text-muted-foreground">· {day.day}</span></p>
      {visits.length > 0 && (
        <ul className="mt-2 space-y-2 border-t pt-2">
          {visits.slice(0, LISTED).map(({ v, s, nth }) => (
            <li key={v.id + nth} className="flex gap-3">
              <span className="tabular-nums text-muted-foreground">{clock.format(new Date(s.at))}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate">{v.device} · {fromOf(s)}</span>
                <span className="block truncate text-muted-foreground">{placeOf(v)}{v.visits > 1 && ` · visit ${nth} of ${v.visits}`}</span>
              </span>
              <span className="text-right tabular-nums">{duration(s.seconds)}<span className="block text-muted-foreground">{s.views} {s.views === 1 ? "page" : "pages"}</span></span>
            </li>
          ))}
        </ul>
      )}
      {visits.length > LISTED && <p className="mt-2 text-muted-foreground">and {visits.length - LISTED} more</p>}
    </div>
  );
}

function Top({ title, rows }: { title: string; rows: { name: string; n: number }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.n));
  return (
    <section className={card}>
      <h2 className="mb-3 flex justify-between font-semibold">{title}<span className="text-sm font-normal text-muted-foreground">Visitors</span></h2>
      <ul className="space-y-3 text-sm">
        {rows.map((r) => (
          <li key={r.name}>
            <div className="flex justify-between gap-4"><span className="truncate" title={r.name}>{r.name}</span><span className="tabular-nums">{r.n}</span></div>
            <div className="mt-1 h-1 rounded-r bg-primary" style={{ width: `${(r.n / max) * 100}%` }} />
          </li>
        ))}
        {!rows.length && <li className="text-muted-foreground">No visits.</li>}
      </ul>
    </section>
  );
}
