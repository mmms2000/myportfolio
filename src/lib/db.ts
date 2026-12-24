import postgres from "postgres";
import { cache } from "react";
import { SEED, type Project, type ProjectInput } from "./projects.ts";

// ponytail: raw SQL on one table, no ORM - add Prisma when there's a second table worth modelling
const sql = process.env.DATABASE_URL
  ? postgres(process.env.DATABASE_URL, {
      max: 3,
      prepare: false, // works behind poolers in transaction mode (Neon, Supabase)
      transform: postgres.camel, // demo_url <-> demoUrl
    })
  : null;

export const hasDb = sql !== null;

// Creates the table and seeds it on first use, so a fresh database needs no setup step.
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
