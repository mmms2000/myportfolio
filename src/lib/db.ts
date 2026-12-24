import { unstable_cache } from "next/cache";
import postgres from "postgres";
import { cache } from "react";
import { SEED, type Project, type ProjectInput } from "./projects.ts";
import { TZ, type VisitInput, type Visitor } from "./visits.ts";

// ponytail: raw SQL on two unrelated tables, no ORM - add one when tables start to reference each other
const sql = process.env.DATABASE_URL
  ? postgres(process.env.DATABASE_URL, {
      max: 3,
      idle_timeout: 20, // let go of quiet connections, so none is found dead after the database slept
      connect_timeout: 10,
      prepare: false, // works behind poolers in transaction mode (Neon, Supabase)
      transform: postgres.camel, // demo_url <-> demoUrl
    })
  : null;

export const hasDb = sql !== null;

// Creates the tables and seeds the projects on first use, so a fresh database needs no setup step.
let ready: Promise<postgres.Sql> | null = null;
function db() {
  if (!sql) throw new Error("DATABASE_URL is not set");
  ready ??= (async () => {
    // One cheap question on a cold start. It must name the newest table or column below.
    const [{ done }] = await sql`select to_regclass('limits') is not null as done`;
    if (done) return sql;
    await sql.begin(async (tx) => {
      await tx`select pg_advisory_xact_lock(7201)`; // two cold starts take turns
      await tx`
        create table if not exists projects (
          id serial primary key,
          position integer not null default 0,
          title text not null,
          description text not null default '',
          image text,
          tags text[] not null default '{}',
          demo_url text,
          github_url text,
          private boolean not null default false
        )`;
      await tx`
        create table if not exists visits (
          id bigint generated always as identity primary key,
          at timestamptz not null default now(),
          visitor text not null,
          path text not null,
          source text,
          medium text,
          campaign text,
          country text,
          region text,
          city text,
          device text not null,
          os text not null,
          browser text not null
        )`;
      await tx`create index if not exists visits_at on visits (at)`;
      await tx`
        alter table visits add column if not exists view uuid unique,
          add column if not exists seconds int, add column if not exists person uuid`;
      await tx`create table if not exists limits (key text primary key, n int not null, since timestamptz not null)`;
      const [{ count }] = await tx`select count(*)::int as count from projects`;
      if (count === 0) {
        const rows = SEED.map((p, position) => ({ ...p, position }));
        await tx`insert into projects ${tx(rows)}`;
      }
    });
    return sql;
  })().catch((e) => {
    ready = null; // retry on the next request instead of caching the failure
    throw e;
  });
  return ready;
}

const COLUMNS = ["title", "description", "image", "tags", "demoUrl", "githubUrl", "private"] as const;

async function readProjects(): Promise<Project[]> {
  const q = await db();
  return [...(await q<Project[]>`select ${q(["id", ...COLUMNS])} from projects order by position, id`)];
}

// Always from the database, for the admin.
export const freshProjects = async () => (sql ? readProjects() : SEED.map((p, i) => ({ ...p, id: i + 1 })));

// For the public pages. Kept until the admin API revalidates, so made-up addresses under /work can't reach the database.
// A new deployment starts with a fresh copy (the commit in the key).
// cache: the layout and the page both ask for it in the same render
export const listProjects = cache(sql ? unstable_cache(readProjects, ["projects", process.env.VERCEL_GIT_COMMIT_SHA ?? ""]) : freshProjects);

// New projects go on top - the list is newest first.
export async function createProject(input: ProjectInput): Promise<Project> {
  const q = await db();
  const [row] = await q<Project[]>`
    insert into projects (position, title, description, image, tags, demo_url, github_url, private)
    select coalesce(min(position), 0) - 1, ${input.title}, ${input.description}, ${input.image},
           ${input.tags}::text[], ${input.demoUrl}, ${input.githubUrl}, ${input.private}
    from projects
    returning ${q(["id", ...COLUMNS])}`;
  return row;
}

export async function updateProject(id: number, input: ProjectInput): Promise<Project | null> {
  const q = await db();
  const [row] = await q<Project[]>`
    update projects set ${q(input, COLUMNS)} where id = ${id}
    returning ${q(["id", ...COLUMNS])}`;
  return row ?? null;
}

export async function deleteProject(id: number): Promise<boolean> {
  const q = await db();
  const res = await q`delete from projects where id = ${id}`;
  return res.count > 0;
}

// ids in display order; ids not listed keep their old position.
export async function reorderProjects(ids: number[]): Promise<void> {
  const q = await db();
  await q`
    update projects set position = v.pos
    from unnest(${ids}::int[]) with ordinality as v(id, pos)
    where projects.id = v.id`;
}

// True until `key` has been used `max` times in `minutes`. One row per key, so requests sent all at once still count one by one.
export async function allow(key: string, max: number, minutes: number): Promise<boolean> {
  const q = await db();
  const [{ n }] = await q<{ n: number }[]>`
    with old as (delete from limits where since < now() - interval '1 day' and key <> ${key})
    insert into limits as l (key, n, since) values (${key}, 1, now())
    on conflict (key) do update set
      n = case when l.since < now() - make_interval(mins => ${minutes}) then 1 else l.n + 1 end,
      since = case when l.since < now() - make_interval(mins => ${minutes}) then now() else l.since end
    returning n`;
  return n <= max;
}

// The endpoint is public: allow() caps one address, and this caps everyone together per hour.
// ponytail: rows are kept forever - delete old ones if the table ever nears the plan's storage
export async function addVisit(v: VisitInput): Promise<void> {
  const q = await db();
  // no cookie on a later page (blocked, or not back yet): still the person who arrived earlier today
  await q`
    insert into visits (view, person, visitor, path, source, medium, campaign, country, region, city, device, os, browser)
    select ${v.view}::uuid,
           coalesce(${v.person}::uuid, (select person from visits where visitor = ${v.visitor} and at > now() - interval '1 day' order by id desc limit 1)),
           ${v.visitor}, ${v.path}, ${v.source}, ${v.medium}, ${v.campaign}, ${v.country}, ${v.region}, ${v.city},
           ${v.device}, ${v.os}, ${v.browser}
    where (select count(*) from visits where at > now() - interval '1 hour') < 5000
    on conflict (view) do nothing`;
}

// Sent every time the page is hidden or left, so only a longer time replaces the last one.
export async function addVisitTime(view: string, seconds: number): Promise<void> {
  const q = await db();
  await q`update visits set seconds = greatest(seconds, ${seconds}::int) where view = ${view}::uuid and at > now() - interval '1 day'`;
}

type Count = { a: string | null; b: string | null; n: number };

// The last `days` days, today included, in Seoul time. `day` (YYYY-MM-DD) narrows the lists to that one day.
export async function visitStats(days: number, day: string | null = null) {
  const q = await db();
  const since = q`(date_trunc('day', now() at time zone ${TZ}) - make_interval(days => ${days - 1})) at time zone ${TZ}`;
  const who = q`coalesce(person::text, visitor)`;
  const top = (a: string, b?: string) => q<Count[]>`
    select ${q(a)} as a, ${b ? q(b) : q`null`} as b, count(distinct ${who})::int as n
    from visits where at >= ${since} ${day ? q`and to_char(at at time zone ${TZ}, 'YYYY-MM-DD') = ${day}` : q``} ${a === "source" ? q`and source is not null` : q``}
    group by 1, 2 order by n desc, a limit 8`;
  const [[total], daily, people, sources, countries, cities, devices, browsers, pages] = await Promise.all([
    q<{ visitors: number; views: number }[]>`
      select count(distinct ${who})::int as visitors, count(*)::int as views from visits where at >= ${since}`,
    q<{ day: string; views: number; visitors: number }[]>`
      select to_char(d, 'YYYY-MM-DD') as day, count(v.id)::int as views, count(distinct ${who})::int as visitors
      from generate_series(date_trunc('day', now() at time zone ${TZ}) - make_interval(days => ${days - 1}),
                           date_trunc('day', now() at time zone ${TZ}), interval '1 day') as d
      left join visits v on v.at >= d at time zone ${TZ} and v.at < (d + interval '1 day') at time zone ${TZ}
      group by d order by d`,
    // everyone seen in the period, with every visit they ever made
    q<Visitor[]>`
      with v as (select *, ${who} as who from visits),
      marked as (
        select *, coalesce(at - lag(at + make_interval(secs => coalesce(seconds, 0))) over w > interval '30 minutes', true) as arrived
        from v where who in (select who from v where at >= ${since}) window w as (partition by who order by at, id)),
      numbered as (select *, count(*) filter (where arrived) over (partition by who order by at, id) as nth from marked),
      stays as (
        select who, min(at) as began, count(*)::int as views, sum(seconds)::int as seconds,
          (array_agg(source order by at, id) filter (where source is not null))[1] as source,
          (array_agg(medium order by at, id) filter (where source is not null))[1] as medium,
          (array_agg(campaign order by at, id) filter (where source is not null))[1] as campaign,
          (array_agg(country order by at, id))[1] as country, (array_agg(city order by at, id))[1] as city,
          (array_agg(device order by at, id))[1] as device, (array_agg(os order by at, id))[1] as os,
          (array_agg(browser order by at, id))[1] as browser,
          json_agg(json_build_object('at', at, 'path', path, 'seconds', seconds) order by at, id) as pages
        from numbered group by who, nth)
      select who as id, count(*)::int as visits, min(began) as first,
        (array_agg(country order by began desc))[1] as country, (array_agg(city order by began desc))[1] as city,
        (array_agg(device order by began desc))[1] as device, (array_agg(os order by began desc))[1] as os,
        (array_agg(browser order by began desc))[1] as browser,
        json_agg(json_build_object('at', began, 'source', source, 'medium', medium,
          'campaign', campaign, 'views', views, 'seconds', seconds, 'pages', pages) order by began desc) as stays
      from stays group by who order by max(began) desc limit 500`,
    top("source", "medium"),
    top("country"),
    top("city", "country"),
    top("device"),
    top("browser", "os"),
    top("path"),
  ]);
  return { total, daily, people, sources, countries, cities, devices, browsers, pages };
}
