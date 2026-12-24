"use client";

import { useMemo, useState } from "react";
import { duration, summarise } from "@/lib/stats.ts";
import { VisitorTable, type Row } from "./VisitorTable";

export type Person = {
  id: string;
  visits: number;
  stays: {
    at: number; time: string; from: string; source: string | null; place: string; country: string; city: string; device: string; browser: string;
    seconds: number | null; pages: { day: string; clock: string; path: string; seconds: number | null }[];
  }[];
};
type Stay = Person["stays"][number];

const RANGES = [7, 30, 90];
const card = "bg-card rounded-lg shadow-xs p-5";
const pill = "rounded-full border border-input px-3 py-1 text-sm hover:border-primary disabled:pointer-events-none disabled:opacity-40 aria-pressed:bg-secondary aria-pressed:font-semibold";
const many = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;
const onDay = (day: string) => (s: Stay) => s.pages.some((p) => p.day === day);

// The columns describe the latest visit, or everything on the chosen day.
function toRow(v: Person, day: string | null): Row {
  const stays = day ? v.stays.filter(onDay(day)) : v.stays, shown = day ? stays : stays.slice(0, 1), first = v.stays.at(-1)!;
  const timed = shown.filter((s) => s.seconds !== null);
  return {
    id: v.id,
    last: stays[0].time,
    first: first.time,
    from: stays[0].from,
    place: stays[0].place,
    device: stays[0].device,
    browser: stays[0].browser,
    visits: v.visits,
    views: shown.reduce((n, s) => n + s.pages.length, 0),
    spent: duration(timed.length ? timed.reduce((n, s) => n + s.seconds!, 0) : null),
    stays: stays.slice(0, 4).map((s) => ({
      time: s.time, from: s.from, spent: duration(s.seconds), views: s.pages.length,
      pages: s.pages.slice(0, 5).map((p) => ({ time: p.clock, path: p.path, spent: duration(p.seconds) })),
    })),
  };
}

// The page brings 90 days along, so changing the period or the day never waits for the server.
export function Dashboard({ people, calendar }: { people: Person[]; calendar: { day: string; label: string }[] }) {
  const [range, setRange] = useState(30);
  const [day, setDay] = useState<string | null>(null);
  const [over, setOver] = useState<number | null>(null);
  const days = useMemo(() => calendar.slice(-range), [calendar, range]);
  const all = useMemo(() => summarise(people, days.map((d) => d.day)), [people, days]);
  const { top } = useMemo(() => (day ? summarise(people, [day]) : all), [people, day, all]);
  const rows = useMemo(() => {
    if (!day) return people.filter((v) => all.seen.has(v.id)).slice(0, 50).map((v) => toRow(v, null));
    const latest = (v: Person) => v.stays.find(onDay(day))?.at ?? 0;
    return people.filter(latest).sort((a, b) => latest(b) - latest(a)).slice(0, 50).map((v) => toRow(v, day));
  }, [people, day, all]);
  const most = Math.max(1, ...all.daily.map((d) => d.visitors));
  const at = days.findIndex((d) => d.day === day), picked = all.daily[at];

  const list = (
    <section className={card}>
      <h2 className="font-semibold">{day ? "Visitors that day" : "Latest visitors"}</h2>
      <p className="mb-3 text-sm text-muted-foreground">Point at or tap a row to see {day ? "what they did that day" : "their latest visits"}: when, how long and which pages.</p>
      {rows.length ? <VisitorTable key={day} rows={rows} /> : <p className="text-sm text-muted-foreground">No visits {day ? "that day" : "yet"}.</p>}
    </section>
  );

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Visitors</h1>
        <div role="group" aria-label="Period" className="flex gap-1">
          {RANGES.map((d) => <button key={d} type="button" className={pill} aria-pressed={d === range} onClick={() => { setRange(d); setDay(null); setOver(null); }}>{d} days</button>)}
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {([["Visitors", all.seen.size, "different browsers"], ["Came back", all.back, "visited more than once"], ["Page views", all.views, "every page opened"]] as const).map(([label, n, note]) => (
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
        <div className="relative flex h-40 items-stretch gap-[2px] border-b" onPointerLeave={() => setOver(null)}>
          <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 border-t text-xs text-muted-foreground">{most}</span>
          {all.daily.map((d, i) => (
            <button key={d.day} type="button" aria-pressed={d.day === day} aria-label={`${d.day}: ${many(d.visitors, "visitor")}, ${many(d.views, "page view")}`}
              onClick={() => setDay(d.day === day ? null : d.day)} onPointerEnter={(e) => e.pointerType === "mouse" && setOver(i)}
              className="group flex min-w-0 flex-1 items-end justify-center rounded-t aria-pressed:bg-secondary">
              <span className={`block w-full max-w-6 rounded-t bg-primary group-hover:opacity-75 ${day && d.day !== day ? "opacity-40" : ""}`} style={{ height: `${(d.visitors / most) * 100}%` }} />
            </button>
          ))}
          {over !== null && <DayCard {...all.daily[over]} people={people} left={over < days.length / 2} at={(over + 0.5) / days.length} />}
        </div>
        <div className="mt-2 flex justify-between text-xs text-muted-foreground" aria-hidden>
          <span>{days[0].day}</span>
          <span>{days.at(-1)!.day}</span>
        </div>
        <details className="mt-3 text-sm">
          <summary className="cursor-pointer text-muted-foreground hover:text-foreground">Show as table</summary>
          <table className="mt-2 w-full text-left tabular-nums">
            <thead><tr className="text-muted-foreground"><th>Day</th><th>Visitors</th><th>Page views</th></tr></thead>
            <tbody>{all.daily.toReversed().map((d) => <tr key={d.day} className="border-t"><td className="py-1"><button type="button" onClick={() => setDay(d.day)} className="underline-offset-4 hover:underline">{d.day}</button></td><td>{d.visitors}</td><td>{d.views}</td></tr>)}</tbody>
          </table>
        </details>
      </section>

      {picked && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold">
            {days[at].label}{" "}
            <span className="text-sm font-normal text-muted-foreground">{many(picked.visitors, "visitor")} · {many(picked.views, "page view")}</span>
          </h2>
          <div role="group" aria-label="Day" className="flex gap-1">
            <button type="button" className={pill} aria-label="Previous day" disabled={at === 0} onClick={() => setDay(days[at - 1].day)}>←</button>
            <button type="button" className={pill} aria-label="Next day" disabled={at === days.length - 1} onClick={() => setDay(days[at + 1].day)}>→</button>
            <button type="button" className={pill} onClick={() => setDay(null)}>All {range} days</button>
          </div>
        </div>
      )}
      {day && list}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Top title="Came from" rows={top.source} />
        <Top title="Device" rows={top.device} />
        <Top title="Country" rows={top.country} />
        <Top title="City" rows={top.city} />
        <Top title="Browser" rows={top.browser} />
        <Top title="Page" rows={top.path} />
      </div>

      {!day && list}
    </>
  );
}

const LISTED = 6;

// Beside the hovered bar on wide screens, across the chart on narrow ones. Phones have no hover; pressing the bar shows the same below.
function DayCard({ day, visitors, views, people, left, at }: { day: string; visitors: number; views: number; people: Person[]; left: boolean; at: number }) {
  const visits = people.flatMap((v) => v.stays.flatMap((s, i) => (onDay(day)(s) ? [{ v, s, nth: v.visits - i }] : []))).sort((a, b) => b.s.at - a.s.at);
  const side = left ? { "--l": `calc(${at * 100}% + 1.25rem)`, "--r": "auto" } : { "--l": "auto", "--r": `calc(${(1 - at) * 100}% + 1.25rem)` };
  return (
    <div style={side as React.CSSProperties} aria-hidden
      className="pointer-events-none absolute inset-x-0 top-2 z-10 rounded-md border bg-background p-3 text-xs shadow-lg md:left-[var(--l)] md:right-[var(--r)] md:w-96">
      <p><b>{visitors}</b> {visitors === 1 ? "visitor" : "visitors"} · {many(views, "view")} <span className="text-muted-foreground">· {day}</span></p>
      {visits.length > 0 && (
        <ul className="mt-2 space-y-2 border-t pt-2">
          {visits.slice(0, LISTED).map(({ v, s, nth }) => (
            <li key={v.id + nth} className="flex gap-3">
              <span className="tabular-nums text-muted-foreground">{s.pages[0].clock}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate">{s.device} · {s.from}</span>
                <span className="block truncate text-muted-foreground">{s.place}{v.visits > 1 && ` · visit ${nth} of ${v.visits}`}</span>
              </span>
              <span className="text-right tabular-nums">{duration(s.seconds)}<span className="block text-muted-foreground">{many(s.pages.length, "page")}</span></span>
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
