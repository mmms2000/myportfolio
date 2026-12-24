import type { Metadata } from "next";
import { Go } from "@/components/go";
import { Typer } from "@/components/live";
import { Cta, Eyebrow, Lines, Timeline } from "@/components/parts";
import { caseOf, CASES, isLive, nameOf, slugOf } from "@/lib/cases.ts";
import { listProjects } from "@/lib/db.ts";
import { STACK } from "@/lib/site.ts";

export const metadata: Metadata = { title: "About", description: "Moses Myat Min Shwe, a full-stack developer in Busan. Background, principles, technology and project timeline." };

const TOOLS = ["React", "Spring Boot", "Next.js", "PostgreSQL", "TypeScript", "WebSocket", "Tailwind", "Java"];
const RULES: [key: string, title: string, text: string][] = [
  ["easytongyeok", "No installation required", "Listeners scan a QR code, choose a language and hear the interpreter in their browser."],
  ["wintrans", "Efficient by design", "English, Vietnamese, Burmese, Chinese and more: each language is translated once and shared with everyone who selected it."],
  ["winkoreavisa", "Personal data protected", "Sensitive information is encrypted, masked in lists, and staff access is logged."],
  ["bmfweb", "Easy to run without me", "Staff edit content in three languages from the admin panel, with no code change."],
];

export default async function About() {
  const projects = await listProjects();
  const spring = projects.filter((p) => p.tags.includes("Spring Boot")).length;
  const since = projects.flatMap((p) => caseOf(p)?.start.slice(0, 4) ?? []).sort()[0];
  const stats: [string | number, string][] = [
    [projects.length, "projects"],
    [projects.filter(isLive).length, "live online"],
    [spring, "with a Spring Boot back end"],
    ...(since ? [[since, "earliest project shown"] as [string, string]] : []),
  ];
  return (
    <>
      <section className="page wrap about-top">
        <div>
          <Eyebrow>about</Eyebrow>
          <Lines as="h1" className="title" lines={["Full-stack,", "from interface", "to database."]} />
          <div className="about-bio">
            <Typer text="I'm Moses Myat Min Shwe, a full-stack developer based in Busan, Korea. I work with React and Next.js on the front end, and Spring Boot and PostgreSQL on the back end. Many of my projects serve international students, interpreters and the Myanmar community in Korea." />
          </div>
          <dl className="mini">
            {stats.map(([n, label]) => (
              <div key={label}>
                <dd className="disp">{n}</dd>
                <dt className="mono">{label}</dt>
              </div>
            ))}
          </dl>
        </div>
        <div className="portrait enter">
          <img src="/me.png" alt="Portrait of Moses" width={460} height={460} />
        </div>
      </section>

      <div className="tools disp" aria-label={TOOLS.join(", ")}>
        <div className="marquee-track" aria-hidden>
          {[...TOOLS, ...TOOLS].map((t, i) => (
            <span key={i}>{t}</span>
          ))}
        </div>
      </div>

      <section className="sec wrap">
        <Eyebrow n="01">principles</Eyebrow>
        <Lines lines={["What guides", "my work."]} />
        <ul className="rules">
          {RULES.map(([key, title, text]) => {
            const p = projects.find((x) => caseOf(x) === CASES[key]);
            return (
              <li key={key} style={{ "--c": CASES[key].accent } as React.CSSProperties}>
                <h3 className="disp">{title}</h3>
                <p>{text}</p>
                {p && <Go href={`/work/${slugOf(p)}`} className="tag" data-cursor="Open case">{nameOf(p)[0]} →</Go>}
              </li>
            );
          })}
        </ul>
      </section>

      <section id="timeline" className="sec wrap split">
        <div className="split-side">
          <Eyebrow n="02">timeline</Eyebrow>
          <Lines lines={["Projects by", "start date."]} />
        </div>
        <Timeline projects={projects} />
      </section>

      <section className="sec wrap">
        <Eyebrow n="03">technology</Eyebrow>
        <div className="toolbox">
          {STACK.map((s) => (
            <div key={s.title} className="reveal">
              <h3 className="disp">{s.title}</h3>
              <ul>{s.items.map((t) => <li key={t}>{t}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>
      <Cta />
    </>
  );
}
