import { caseOf, month, nameOf, slugOf } from "@/lib/cases.ts";
import type { Project } from "@/lib/projects.ts";
import { EMAIL, LINKS } from "@/lib/site.ts";
import { Go } from "./go";
import { Clock, Typer } from "./live";

const vars = (o: Record<string, string | number>) => o as React.CSSProperties;

export function Eyebrow({ n, children }: { n?: string; children: React.ReactNode }) {
  return (
    <p className="eyebrow mono">
      {n && <b>{n}</b>}
      <i>//</i> {children}
    </p>
  );
}

// A heading whose lines rise out of a mask one after another. The last is lime.
// "title" plays on load (page titles), "h2" follows the scroll.
export function Lines({ as: T = "h2", className = "h2", lines, children }: { as?: "h1" | "h2"; className?: string; lines: string[]; children?: React.ReactNode }) {
  return (
    <T className={`${className} disp`}>
      {lines.map((l, i) => (
        <span key={l} className="ln" style={vars({ "--i": i })}>
          <span className={i && i === lines.length - 1 ? "acc" : undefined}>{l}</span>{" "}
        </span>
      ))}
      {children}
    </T>
  );
}

// Same idea, letter by letter. Letters stay grouped in words so lines break properly.
export function Letters({ text }: { text: string }) {
  let i = 0;
  return (
    <h1 className="title case-title disp">
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {text.normalize("NFC").split(" ").map((w, k) => (
          <span key={k}>
            <span className="word">
              {[...w].map((c) => (
                <span key={i} className="ch" style={vars({ "--i": i++ })}>{c}</span>
              ))}
            </span>{" "}
          </span>
        ))}
      </span>
    </h1>
  );
}

// First commits, newest first. Projects without a known date are left out.
export function Timeline({ projects, limit }: { projects: Project[]; limit?: number }) {
  const rows = projects
    .flatMap((p) => {
      const c = caseOf(p);
      return c ? [{ p, c }] : [];
    })
    .sort((a, b) => b.c.start.localeCompare(a.c.start))
    .slice(0, limit);
  return (
    <ol className="tl">
      {rows.map(({ p, c }) => (
        <li key={p.id}>
          <Go href={`/work/${slugOf(p)}`} data-cursor="Open case">
            <time className="mono" dateTime={c.start}>{month(c.start)}</time>
            <h3 className="disp">{nameOf(p)[0]}</h3>
            <p>{c.lead}</p>
          </Go>
        </li>
      ))}
    </ol>
  );
}

export function Cta() {
  return (
    <section className="cta wrap">
      <div>
        <Lines lines={["Have a project", "to discuss?"]} />
        <Typer text="A short description of your users and the problem to solve is enough to begin." />
      </div>
      <Go href="/contact" className="round" aria-label="Contact me" data-cursor="Contact">
        <svg viewBox="0 0 200 200" aria-hidden>
          <path id="ring" d="M100 100m-76 0a76 76 0 1 1 152 0a76 76 0 1 1 -152 0" fill="none" />
          <text className="mono"><textPath href="#ring" textLength="470">contact me · full-stack developer · busan ·</textPath></text>
        </svg>
        <span aria-hidden>→</span>
      </Go>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="ftr wrap">
      <div className="ftr-cols">
        <div>
          <Go href="/" className="logo">
            <span className="logo-mark">M</span>moses<i>.</i>
          </Go>
          <p>Moses Myat Min Shwe. Full-stack developer in Busan, building multilingual web platforms.</p>
        </div>
        <div>
          <h4 className="mono">pages</h4>
          <ul>
            <li><Go href="/">Index</Go></li>
            <li><Go href="/work">Work</Go></li>
            <li><Go href="/about">About</Go></li>
            <li><Go href="/contact">Contact</Go></li>
          </ul>
        </div>
        <div>
          <h4 className="mono">profiles</h4>
          <ul>
            {Object.entries(LINKS).map(([name, href]) => (
              <li key={name}><a href={href} target="_blank" rel="noreferrer">{name}</a></li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="mono">contact</h4>
          <ul>
            <li><a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
            <li className="mono dim">
              <b className="dot" style={{ display: "inline-block", marginRight: 8 }} />
              Busan <Clock />
            </li>
          </ul>
        </div>
      </div>
      <div className="ftr-big disp" aria-hidden>
        Moses<i />
      </div>
      <div className="ftr-base mono">
        <span>© {new Date().getFullYear()} Moses Myat Min Shwe</span>
        <span>Built with Next.js and PostgreSQL</span>
      </div>
    </footer>
  );
}
