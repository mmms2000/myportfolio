import { revalidatePath } from "next/cache";
import { createProject, listProjects, reorderProjects } from "@/lib/db.ts";
import { parseProject } from "@/lib/projects.ts";
import { guard } from "@/lib/session.ts";

// GET -> all projects in display order (public, same data as the home page)
export async function GET() {
  return Response.json(await listProjects());
}

// POST <project> -> creates it at the top of the list
export async function POST(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  const parsed = parseProject(await req.json().catch(() => null));
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 });
  const project = await createProject(parsed.value);
  revalidatePath("/", "layout");
  return Response.json(project, { status: 201 });
}

// PATCH { order: number[] } -> saves the display order
export async function PATCH(req: Request) {
  const denied = await guard();
  if (denied) return denied;
  const order = (await req.json().catch(() => null))?.order;
  if (!Array.isArray(order) || !order.every(Number.isInteger)) {
    return Response.json({ error: "order must be a list of project ids" }, { status: 400 });
  }
  await reorderProjects(order);
  revalidatePath("/", "layout");
  return Response.json({ ok: true });
}
