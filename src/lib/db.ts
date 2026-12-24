import postgres from "postgres";
import { cache } from "react";
import { SEED, type Project, type ProjectInput } from "./projects.ts";
import { TZ, type Visit, type VisitInput } from "./visits.ts";

// ponytail: raw SQL on two unrelated tables, no ORM - add one when tables start to reference each other
const sql = process.env.DATABASE_URL
  ? postgres(process.env.DATABASE_URL, {
      max: 3,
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
    await sql`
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
    await sql`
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
    await sql`create index if not exists visits_at on visits (at)`;
    await sql.begin(async (tx) => {
      // lock so two cold starts can't both see an empty table and seed twice
      await tx`lock table projects in exclusive mode`;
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

// cache: the layout and the page both ask for it in the same render
export const listProjects = cache(async (): Promise<Project[]> => {
  if (!sql) return SEED.map((p, i) => ({ ...p, id: i + 1 }));
  const q = await db();
  return q<Project[]>`select ${q(["id", ...COLUMNS])} from projects order by position, id`;
});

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

// The endpoint is public, so both one visitor and everyone together are capped per hour.
// ponytail: rows are kept forever - delete old ones if the table ever nears the plan's storage
export async function addVisit(v: VisitInput): Promise<void> {
  const q = await db();
  await q`
    insert into visits (visitor, path, source, medium, campaign, country, region, city, device, os, browser)
    select ${v.visitor}, ${v.path}, ${v.source}, ${v.medium}, ${v.campaign}, ${v.country}, ${v.region}, ${v.city},
           ${v.device}, ${v.os}, ${v.browser}
    from (select count(*) as total, count(*) filter (where visitor = ${v.visitor}) as mine
          from visits where at > now() - interval '1 hour') as hour
    where total < 5000 and mine < 200`;
}

type Count = { a: string | null; b: string | null; n: number };

// The last `days` days, today included, in Seoul time.
export async function visitStats(days: number) {
  const q = await db();
  const since = q`(date_trunc('day', now() at time zone ${TZ}) - make_interval(days => ${days - 1})) at time zone ${TZ}`;
  const top = (a: string, b?: string) => q<Count[]>`
    select ${q(a)} as a, ${b ? q(b) : q`null`} as b, count(distinct visitor)::int as n
    from visits where at >= ${since} ${a === "source" ? q`and source is not null` : q``}
    group by 1, 2 order by n desc, a limit 8`;
  const [daily, recent, sources, countries, cities, devices, browsers, pages] = await Promise.all([
    q<{ day: string; views: number; visitors: number }[]>`
      select to_char(d, 'YYYY-MM-DD') as day, count(v.id)::int as views, count(distinct v.visitor)::int as visitors
      from generate_series(date_trunc('day', now() at time zone ${TZ}) - make_interval(days => ${days - 1}),
                           date_trunc('day', now() at time zone ${TZ}), interval '1 day') as d
      left join visits v on v.at >= d at time zone ${TZ} and v.at < (d + interval '1 day') at time zone ${TZ}
      group by d order by d`,
    q<Visit[]>`
      select id, at, path, source, medium, campaign, country, region, city, device, os, browser
      from visits where at >= ${since} order by at desc, id desc limit 50`,
    top("source", "medium"),
    top("country"),
    top("city", "country"),
    top("device"),
    top("browser", "os"),
    top("path"),
  ]);
  return { daily, recent, sources, countries, cities, devices, browsers, pages };
}
