"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowDown, ArrowUp, ChartColumn, ExternalLink, LogOut, Pencil, Plus, Trash2 } from "lucide-react";
import type { Project, ProjectInput } from "@/lib/projects.ts";

const input =
  "w-full px-3 py-2 rounded-md border border-input bg-background focus:outline-none focus:ring-2 focus:ring-primary";

// fetch that throws the API's { error } message on any non-2xx
async function api<T>(url: string, method: string, body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) throw new Error((await res.json().catch(() => null))?.error ?? `Request failed (${res.status})`);
  return res.status === 204 ? (undefined as T) : res.json();
}

export function LoginForm() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/api/auth", "POST", { password: new FormData(e.currentTarget).get("password") });
      location.reload();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto max-w-sm space-y-4 bg-card p-8 rounded-lg shadow-xs">
      <h1 className="text-2xl font-bold">Admin</h1>
      <input name="password" type="password" required autoFocus placeholder="Password" className={input} />
      <button disabled={busy} className="cosmic-button w-full disabled:opacity-70">
        {busy ? "Checking..." : "Log in"}
      </button>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </form>
  );
}

const EMPTY: ProjectInput = { title: "", description: "", image: "", tags: [], demoUrl: "", githubUrl: "", private: false };

export function AdminPanel({ initial, hasDb }: { initial: Project[]; hasDb: boolean }) {
  const [projects, setProjects] = useState(initial);
  const [editing, setEditing] = useState<Project | "new" | null>(null);
  const [error, setError] = useState("");

  const run = async (fn: () => Promise<void>) => {
    setError("");
    try {
      await fn();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const move = (index: number, by: -1 | 1) =>
    run(async () => {
      const next = [...projects];
      [next[index], next[index + by]] = [next[index + by], next[index]];
      setProjects(next);
      try {
        await api("/api/projects", "PATCH", { order: next.map((p) => p.id) });
      } catch (err) {
        setProjects(projects); // put it back if the save failed
        throw err;
      }
    });

  const remove = (p: Project) =>
    run(async () => {
      if (!confirm(`Delete "${p.title}"? This can't be undone.`)) return;
      await api(`/api/projects/${p.id}`, "DELETE");
      setProjects((list) => list.filter((x) => x.id !== p.id));
    });

  const save = (data: ProjectInput) =>
    run(async () => {
      if (editing === "new") {
        const created = await api<Project>("/api/projects", "POST", data);
        setProjects((list) => [created, ...list]);
      } else if (editing) {
        const updated = await api<Project>(`/api/projects/${editing.id}`, "PUT", data);
        setProjects((list) => list.map((x) => (x.id === updated.id ? updated : x)));
      }
      setEditing(null);
    });

  const logout = () => run(async () => {
    await api("/api/auth", "DELETE");
    location.reload();
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">
          Projects <span className="text-muted-foreground text-lg">({projects.length})</span>
        </h1>
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/admin/visitors" className="flex items-center gap-1 text-sm hover:text-primary">
            <ChartColumn size={14} /> Visitors
          </Link>
          <a href="/#projects" target="_blank" className="flex items-center gap-1 text-sm hover:text-primary">
            View site <ExternalLink size={14} />
          </a>
          <button onClick={logout} className="flex items-center gap-1 text-sm hover:text-primary">
            <LogOut size={14} /> Log out
          </button>
          <button onClick={() => setEditing("new")} disabled={!hasDb} className="cosmic-button flex items-center gap-2 disabled:opacity-50">
            <Plus size={16} /> New project
          </button>
        </div>
      </div>

      {!hasDb && (
        <p className="rounded-md border border-destructive/50 p-3 text-sm text-destructive">
          DATABASE_URL is not set, so this is the built-in list and nothing can be saved.
        </p>
      )}
      {error && <p className="rounded-md border border-destructive/50 p-3 text-sm text-destructive">{error}</p>}

      {editing && (
        <ProjectForm
          key={editing === "new" ? "new" : editing.id}
          initial={editing === "new" ? EMPTY : editing}
          onSave={save}
          onCancel={() => setEditing(null)}
        />
      )}

      <ul className="space-y-3">
        {projects.map((p, i) => (
          <li key={p.id} className="flex items-center gap-4 bg-card p-3 rounded-lg shadow-xs">
            <div className="flex flex-col">
              <button aria-label="Move up" disabled={!hasDb || i === 0} onClick={() => move(i, -1)} className="p-1 hover:text-primary disabled:opacity-30">
                <ArrowUp size={16} />
              </button>
              <button aria-label="Move down" disabled={!hasDb || i === projects.length - 1} onClick={() => move(i, 1)} className="p-1 hover:text-primary disabled:opacity-30">
                <ArrowDown size={16} />
              </button>
            </div>
            {p.image ? (
              <img src={p.image} alt="" className="h-14 w-20 shrink-0 rounded object-cover object-top" />
            ) : (
              <div className="h-14 w-20 shrink-0 rounded bg-secondary" />
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{p.title}</p>
              {p.demoUrl && (
                <a href={p.demoUrl} target="_blank" className="block truncate text-sm text-muted-foreground hover:text-primary">
                  {p.demoUrl}
                </a>
              )}
            </div>
            <button aria-label="Edit" disabled={!hasDb} onClick={() => setEditing(p)} className="p-2 hover:text-primary disabled:opacity-30">
              <Pencil size={16} />
            </button>
            <button aria-label="Delete" disabled={!hasDb} onClick={() => remove(p)} className="p-2 hover:text-destructive disabled:opacity-30">
              <Trash2 size={16} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ProjectForm({ initial, onSave, onCancel }: { initial: ProjectInput; onSave: (p: ProjectInput) => Promise<void>; onCancel: () => void }) {
  const [busy, setBusy] = useState(false);
  const [image, setImage] = useState(initial.image ?? "");

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const text = (k: string) => String(f.get(k) ?? "");
    setBusy(true);
    // the server validates and splits tags again - this is just the shape it expects
    await onSave({
      title: text("title"),
      description: text("description"),
      image: text("image"),
      tags: text("tags").split(","),
      demoUrl: text("demoUrl"),
      githubUrl: text("githubUrl"),
      private: f.get("private") === "on",
    });
    setBusy(false);
  };

  return (
    <form onSubmit={submit} className="space-y-4 bg-card p-6 rounded-lg shadow-xs border border-primary/40">
      <h2 className="text-xl font-semibold">{initial.title ? `Edit: ${initial.title}` : "New project"}</h2>
      <Field label="Title">
        <input name="title" required maxLength={200} defaultValue={initial.title} className={input} />
      </Field>
      <Field label="Description">
        <textarea name="description" rows={4} maxLength={2000} defaultValue={initial.description} className={input} />
      </Field>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Site URL">
          <input name="demoUrl" type="url" placeholder="https://..." defaultValue={initial.demoUrl ?? ""} className={input} />
        </Field>
        <Field label="GitHub URL">
          <input name="githubUrl" type="url" placeholder="https://github.com/..." defaultValue={initial.githubUrl ?? ""} className={input} />
        </Field>
      </div>
      <Field label="Image (https:// URL or /projects/name.jpg)">
        <div className="flex items-center gap-3">
          <input name="image" value={image} onChange={(e) => setImage(e.target.value)} className={input} />
          {image && <img src={image} alt="" className="h-12 w-16 shrink-0 rounded object-cover object-top" />}
        </div>
      </Field>
      <Field label="Tags (comma separated)">
        <input name="tags" defaultValue={initial.tags.join(", ")} placeholder="Next.js, TypeScript, PostgreSQL" className={input} />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input name="private" type="checkbox" defaultChecked={initial.private} /> Private repo
      </label>
      <div className="flex gap-3">
        <button disabled={busy} className="cosmic-button disabled:opacity-70">
          {busy ? "Saving..." : "Save"}
        </button>
        <button type="button" onClick={onCancel} className="px-6 py-2 rounded-full border border-input hover:border-primary">
          Cancel
        </button>
      </div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-medium">{label}</span>
      {children}
    </label>
  );
}
