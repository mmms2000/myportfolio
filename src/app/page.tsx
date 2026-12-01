import { StarBackground } from "@/components/StarBackground";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { AboutSection } from "@/components/AboutSection";
import { SkillSection } from "@/components/SkillsSection";
import { ProjectsSection } from "@/components/ProjectsSection";
import { ContactSection } from "@/components/ContactSection";
import { listProjects } from "@/lib/db.ts";

// Static page; the admin API calls revalidatePath("/") after every change.
export default async function Home() {
  const projects = await listProjects();
  return (
    <div className="site min-h-screen bg-background text-foreground overflow-x-clip">
      <StarBackground />
      <Navbar />
      <main>
        <HeroSection />
        <AboutSection />
        <SkillSection />
        <ProjectsSection projects={projects} />
        <ContactSection />
      </main>
    </div>
  );
}
