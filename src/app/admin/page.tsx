import type { Metadata } from "next";
import { hasDb, listProjects } from "@/lib/db.ts";
import { isAdmin } from "@/lib/session.ts";
import { AdminPanel, LoginForm } from "./AdminPanel";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };
export const dynamic = "force-dynamic"; // reads the session cookie on every request

export default async function AdminPage() {
  if (!process.env.ADMIN_PASSWORD) {
    return (
      <Shell>
        <p className="text-muted-foreground">
          Admin is off. Set <code>ADMIN_PASSWORD</code> (and <code>DATABASE_URL</code>) in the environment, then redeploy.
        </p>
      </Shell>
    );
  }
  if (!(await isAdmin())) {
    return (
      <Shell>
        <LoginForm />
      </Shell>
    );
  }
  return (
    <Shell>
      <AdminPanel initial={await listProjects()} hasDb={hasDb} />
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container mx-auto max-w-4xl px-4 py-12">{children}</div>
    </div>
  );
}
