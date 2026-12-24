import { revalidatePath } from "next/cache";
import { deleteProject, updateProject } from "@/lib/db.ts";
import { parseProject } from "@/lib/projects.ts";
import { guard } from "@/lib/session.ts";

type Ctx = { params: Promise<{ id: string }> };

const notFound = () => Response.json({ error: "Project not found" }, { status: 404 });

// PUT <project> -> replaces every field of the project
export async function PUT(req: Request, { params }: Ctx) {
  const denied = await guard();
  if (denied) return denied;
  const id = Number((await params).id);
  if (!Number.isInteger(id)) return notFound();
  const parsed = parseProject(await req.json().catch(() => null));
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 });
  const project = await updateProject(id, parsed.value);
  if (!project) return notFound();
  revalidatePath("/", "layout");
  return Response.json(project);
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const denied = await guard();
  if (denied) return denied;
  const id = Number((await params).id);
  if (!Number.isInteger(id) || !(await deleteProject(id))) return notFound();
  revalidatePath("/", "layout");
  return new Response(null, { status: 204 });
}
