import { ExternalLink, Github, Lock } from "lucide-react";
import type { Project } from "@/lib/projects.ts";

export const ProjectsSection = ({ projects }: { projects: Project[] }) => {
  return (
    <section id="projects" className="py-24 px-4 relative">
      <div className="container mx-auto max-w-5xl">
        <h2 className="text-3xl md:text-4xl font-bold mb-4 text-center">
          Featured <span className="text-primary"> Projects</span>
        </h2>

        <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
          Here are some of my recent projects. each one highlights my passion
          for creating clean, responsive, and dynamic web applications using
          modern frameworks and tools.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 stage-3d">
        {projects.map((project) => (
          <div key={project.id} className="scroll-3d">
          <div
            className="group relative bg-card rounded-lg overflow-hidden 
             border-[2px] border-primary
             shadow-[0_0_15px_hsl(var(--primary)),inset_0_0_15px_hsl(var(--primary))]
             hover:shadow-[0_0_25px_hsl(var(--primary)),inset_0_0_20px_hsl(var(--primary))]
             tilt-3d"
          >
            <div className="h-48 md:h-72 overflow-hidden">
              {project.image ? (
                <a href={project.demoUrl ?? undefined}>
                  <img
                    loading="lazy"
                    src={project.image}
                    alt={project.title}
                    className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-110"
                  />
                </a>
              ) : (
                // ponytail: private repos have no screenshots yet - gradient placeholder
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/30 to-primary/5 p-6">
                  <span className="text-lg font-semibold text-center text-foreground/80">
                    {project.title}
                  </span>
                </div>
              )}
            </div>

            <div className="p-6">
              <div className="flex flex-wrap gap-2 mb-4">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2 py-1 text-xs font-medium border rounded-full bg-secondary text-secondary"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <h3 className="text-xl font-semibold mb-1">{project.title} </h3>
              <p className="text-muted-foreground text-sm mb-4">
                {project.description}
              </p>
              <div className="flex justify-between items-center">
                <div className="flex space-x-3 items-center">
                  {project.demoUrl && (
                    <a
                      href={project.demoUrl}
                      className="text-foreground/80 hover:text-primary transition-colors duration-300"
                    >
                      <ExternalLink size={20} />
                    </a>
                  )}
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      className="text-foreground/80 hover:text-primary transition-colors duration-300"
                    >
                      <Github size={20} />
                    </a>
                  )}
                  {project.private && (
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Lock size={14} /> Private repo
                    </span>
                  )}
                </div>
              </div>
            </div>
            </div>
          </div>
          ))}
        </div>
      </div>
    </section>
  );
};
