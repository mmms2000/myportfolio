"use client";

import { useState } from "react";
import { cn } from "../lib/utils";

const skills = [
  // Frontend
  { name: "HTML/CSS", level: 85, category: "frontend" },
  { name: "JavaScript", level: 85, category: "frontend" },
  { name: "React", level: 85, category: "frontend" },
  { name: "React Router", level: 85, category: "frontend" },
  { name: "Recoil", level: 85, category: "frontend" },
  { name: "Redux", level: 80, category: "frontend" },
  { name: "Styled-Components", level: 90, category: "frontend" },
  { name: "Tailwind CSS", level: 80, category: "frontend" },
  { name: "React Query", level: 60, category: "frontend" },
  { name: "Next.js", level: 80, category: "frontend" },
  { name: "TypeScript", level: 75, category: "frontend" },
  { name: "Zustand", level: 75, category: "frontend" },
  { name: "React Hook Form", level: 70, category: "frontend" },
  { name: "i18n (next-intl)", level: 70, category: "frontend" },
  { name: "WebRTC", level: 60, category: "frontend" },

  // Backend
  { name: "Node.js", level: 55, category: "backend" },
  { name: "Express", level: 20, category: "backend" },
  { name: "MongoDB", level: 65, category: "backend" },
  { name: "Spring Boot", level: 75, category: "backend" },
  { name: "Java", level: 70, category: "backend" },
  { name: "PostgreSQL", level: 70, category: "backend" },
  { name: "Redis", level: 55, category: "backend" },
  { name: "REST API", level: 80, category: "backend" },
  { name: "Prisma", level: 65, category: "backend" },
  { name: "WebSocket", level: 65, category: "backend" },

  // Tools
  { name: "Git / GitHub", level: 90, category: "tools" },
  { name: "Vercel", level: 85, category: "tools" },
  { name: "Figma", level: 90, category: "tools" },
  { name: "Visual Studio Code", level: 95, category: "tools" },
  { name: "IntelliJ IDEA", level: 50, category: "tools" },
  { name: "Vite", level: 80, category: "tools" },
  { name: "Gradle", level: 60, category: "tools" },
  { name: "Docker", level: 55, category: "tools" },
  { name: "Firebase / FCM", level: 65, category: "tools" },
  { name: "Google Cloud (STT / Translate)", level: 60, category: "tools" },
];

const categories = ["all", "frontend", "backend", "tools"];

export const SkillSection = () => {
  const [activeCategory, setActiveCategory] = useState("all");

  const filteredSkills = skills.filter(
    (skill) => activeCategory === "all" || skill.category === activeCategory
  );
  return (
    <section id="skills" className="py-24 px-4 bg-secondary/30">
      <div className="container mx-auto max-w-5xl">
        <h2 className="text-3xl md:text-4xl font-bold mb-12 text-center">
          My <span className="text-primary"> Skills</span>
        </h2>
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          {categories.map((category, key) => (
            <button
              key={key}
              className={cn(
                "px-5 py-2 rounded-full transition-colors duration-300 capitalize",
                activeCategory === category
                  ? "bg-primary text-primary-foreground "
                  : "bg-secondary/70 text-foreground hover:bg-secondary "
              )}
              onClick={() => {
                setActiveCategory(category);
              }}
            >
              {category}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 stage-3d">
          {filteredSkills.map((skill, key) => (
            <div key={skill.name} className="scroll-3d">
            <div className="bg-card p-6 rounded-lg shadow-xs tilt-3d">
              <div className="text-left mb-4">
                <h2 className="font-semibold text-lg"> {skill.name}</h2>
              </div>
              <div className="w-full bg-secondary/50 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-primary h-2 rounded-full origin-left animate-[grow_1.5s_ease-out]"
                  style={{ width: skill.level + "%" }}
                />
              </div>
              <div className="text-right mt-1">
                <span className="text-sm text-muted-foreground">
                  {" "}
                  {skill.level}%
                </span>
              </div>
            </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
