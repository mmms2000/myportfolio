import type { Metadata } from "next";
import { freshProjects, hasDb } from "@/lib/db.ts";
import { isAdmin } from "@/lib/session.ts";
import { AdminPanel, LoginForm } from "./AdminPanel";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };
export const dynamic = "force-dynamic"; // reads the session cookie on every request

export default async function AdminPage() {
  if (!process.env.ADMIN_PASSWORD) {
    return (
      <p className="text-muted-foreground">
        Admin is off. Set <code>ADMIN_PASSWORD</code> (and <code>DATABASE_URL</code>) in the environment, then redeploy.
      </p>
    );
  }
  if (!(await isAdmin())) return <LoginForm />;
  return <AdminPanel initial={await freshProjects()} hasDb={hasDb} />;
}
