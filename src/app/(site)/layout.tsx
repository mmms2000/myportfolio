import { Curtain } from "@/components/go";
import { Header } from "@/components/live";
import { Footer } from "@/components/parts";
import { Reveal } from "@/components/reveal";
import { Visit } from "@/components/visit";
import { isLive } from "@/lib/cases.ts";
import { listProjects } from "@/lib/db.ts";

// Header, cursors and curtain live here so they survive a page change.
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const live = (await listProjects()).filter(isLive).length;
  return (
    <div className="site min-h-screen overflow-x-clip">
      <Header live={live} />
      <main>{children}</main>
      <Footer />
      <Curtain />
      <Reveal />
      <Visit />
    </div>
  );
}
