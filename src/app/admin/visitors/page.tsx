import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { hasDb, visitStats } from "@/lib/db.ts";
import { isAdmin } from "@/lib/session.ts";
import { TZ } from "@/lib/visits.ts";

export const metadata: Metadata = { title: "Visitors", robots: { index: false } };
export const dynamic = "force-dynamic";

const RANGES = [7, 30, 90];
const names = new Intl.DisplayNames(["en"], { type: "region" });
const country = (code: string | null) => (code ? names.of(code) ?? code : "Unknown");
const time = new Intl.DateTimeFormat("en-GB", { timeZone: TZ, day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
const card = "bg-card rounded-lg shadow-xs p-5";

export default async function VisitorsPage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  if (!(await isAdmin())) redirect("/admin");
  const asked = Number((await searchParams).days);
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
      {hasDb ? <Stats days={days} /> : (
        <p className="rounded-md border border-destructive/50 p-3 text-sm text-destructive">DATABASE_URL is not set, so visits are not being recorded.</p>
      )}
    </div>
  );
}

async function Stats({ days }: { days: number }) {
  const { daily, sources, countries, cities, devices, browsers, pages, recent } = await visitStats(days);
  const visitors = daily.reduce((n, d) => n + d.visitors, 0), views = daily.reduce((n, d) => n + d.views, 0);
  const top = Math.max(1, ...daily.map((d) => d.visitors));
  return (
    <>
      <dl className="grid grid-cols-2 gap-4">
        {[["Visitors", visitors, "counted once per day"], ["Page views", views, "every page opened"]].map(([label, n, note]) => (
          <div key={label} className={card}>
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="text-4xl font-bold">{n.toLocaleString("en")}</dd>
            <dd className="text-xs text-muted-foreground">{note}</dd>
          </div>
        ))}
      </dl>

      <section className={card}>
        <h2 className="mb-4 font-semibold">Visitors per day</h2>
        <div className="relative flex h-40 items-stretch gap-[2px] border-b" aria-hidden>
          <span className="absolute inset-x-0 top-0 border-t text-xs text-muted-foreground">{top}</span>
          {daily.map((d, i) => (
            <div key={d.day} className="group relative flex min-w-0 flex-1 items-end justify-center">
              <div className="w-full max-w-6 rounded-t bg-primary group-hover:opacity-75" style={{ height: `${(d.visitors / top) * 100}%` }} />
              <div className={`pointer-events-none absolute top-2 z-10 hidden whitespace-nowrap rounded-md border bg-background px-2 py-1 text-xs group-hover:block ${i < daily.length / 2 ? "left-0" : "right-0"}`}>
                <b>{d.visitors}</b> visitors · {d.views} views<br />
                <span className="text-muted-foreground">{d.day}</span>
              </div>
            </div>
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
            <tbody>{daily.toReversed().map((d) => <tr key={d.day} className="border-t"><td className="py-1">{d.day}</td><td>{d.visitors}</td><td>{d.views}</td></tr>)}</tbody>
          </table>
        </details>
      </section>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Top title="Came from" rows={sources.map((r) => ({ name: [r.a, r.b].filter(Boolean).join(" / "), n: r.n }))} />
        <Top title="Device" rows={devices.map((r) => ({ name: r.a ?? "Unknown", n: r.n }))} />
        <Top title="Country" rows={countries.map((r) => ({ name: country(r.a), n: r.n }))} />
        <Top title="City" rows={cities.map((r) => ({ name: r.a ? `${r.a}, ${country(r.b)}` : r.b ? `${country(r.b)}, city unknown` : "Unknown", n: r.n }))} />
        <Top title="Browser" rows={browsers.map((r) => ({ name: `${r.a} on ${r.b}`, n: r.n }))} />
        <Top title="Page" rows={pages.map((r) => ({ name: r.a ?? "/", n: r.n }))} />
      </div>

      <section className={card}>
        <h2 className="mb-3 font-semibold">Latest page views</h2>
        <div className="overflow-x-auto">
          <table className="w-full whitespace-nowrap text-left text-sm">
            <thead>
              <tr className="text-muted-foreground">{["Time (Seoul)", "Came from", "Place", "Device", "Browser", "Page"].map((h) => <th key={h} className="pb-2 pr-5 font-medium">{h}</th>)}</tr>
            </thead>
            <tbody>
              {recent.map((v) => (
                <tr key={v.id} className="border-t [&>td]:py-2 [&>td]:pr-5">
                  <td className="tabular-nums">{time.format(v.at)}</td>
                  <td>{v.source ? [v.source, v.medium, v.campaign].filter(Boolean).join(" / ") : <span className="text-muted-foreground">same visit</span>}</td>
                  <td>{v.country ? [v.city, country(v.country)].filter(Boolean).join(", ") : "Unknown"}</td>
                  <td>{v.device}</td>
                  <td>{v.browser} on {v.os}</td>
                  <td>{v.path}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!recent.length && <p className="text-sm text-muted-foreground">No visits yet.</p>}
        </div>
      </section>
    </>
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
        {!rows.length && <li className="text-muted-foreground">No visits yet.</li>}
      </ul>
    </section>
  );
}
