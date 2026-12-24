import { Clock, ContactForm, Count, Cursors, Header, Typer, WorkRail } from "@/components/live";
import { listProjects } from "@/lib/db.ts";

const STACK = [
  {
    title: "Frontend",
    desc: "Interfaces that are fast and hold up on a phone.",
    items: ["React", "Next.js", "TypeScript", "JavaScript", "Tailwind CSS", "Styled-Components", "Redux", "Zustand", "Recoil", "React Query", "React Hook Form", "next-intl", "HTML/CSS"],
  },
  {
    title: "Backend",
    desc: "APIs, auth and the business logic behind them.",
    items: ["Spring Boot", "Java", "Node.js", "Express", "REST API", "Better Auth", "WebSocket", "WebRTC"],
  },
  {
    title: "Data",
    desc: "Schemas that survive the second version.",
    items: ["PostgreSQL", "Supabase", "Neon", "Drizzle", "Prisma", "MongoDB", "Redis", "Cloudflare R2"],
  },
  {
    title: "Ship & tools",
    desc: "From a pull request to a live URL.",
    items: ["Vercel", "Git / GitHub", "Figma", "VS Code"],
  },
];
const MARQUEE = ["Next.js", "React", "TypeScript", "Spring Boot", "PostgreSQL", "Supabase", "WebSocket", "Tailwind"];
const LINKS = {
  github: "https://github.com/mmms2000",
  linkedin: "https://www.linkedin.com/in/moses-myat-min-shwe-302784296/",
  instagram: "https://www.instagram.com/moses_myat_min_shwe",
  facebook: "https://www.facebook.com/moses.kmc",
};
const STATEMENT = [
  "I'm a full-stack developer who builds the whole thing. I take a product from the first screen to the API and database behind it, then I stay for the part after launch:",
  "the bugs, the fixes, version two.",
];
const pad = (n: number) => String(n).padStart(2, "0");
const words = (s: string) => s.split(" ").map((w, i) => <span key={i}>{w} </span>);

// Static page; the admin API calls revalidatePath("/") after every change.
export default async function Home() {
  const projects = await listProjects();
  const live = projects.filter((p) => p.demoUrl).length;
  const techs = new Set(projects.flatMap((p) => p.tags.map((t) => t.toLowerCase()))).size;

  return (
    <div id="top" className="site min-h-screen overflow-x-clip">
      <Header live={live} />
      <Cursors />

      <main>
        <section className="hero">
          <h1 className="hero-name disp" aria-label="Moses Myat Min Shwe">
            {"MOSES".split("").map((l, i) => (
              <span key={i} className={i === 0 || i === 4 ? "solid" : ""} style={{ animationDelay: `${i * 70}ms` }} aria-hidden>
                {l}
              </span>
            ))}
          </h1>
          <div className="hero-photo">
            <img src="/me.png" alt="Portrait of Moses" width={460} height={460} />
          </div>

          <div className="hero-left">
            <p className="kicker mono">
              <b>//</b> full-stack developer · busan
            </p>
            <p className="hero-lines disp">
              <span className="sel">Front end.</span>
              <br />
              <span className="sel">Back end.</span>
              <br />
              <span className="sel acc">Live on the web.</span>
            </p>
          </div>

          <div className="hero-right">
            <Typer text="Hi, I'm Moses. I build web products end to end: the UI, the API, the database, and the deploy." />
            <div className="btns">
              <a href="#work" className="btn btn-acc">
                Selected work <i>→</i>
              </a>
              <a href="#contact" className="btn btn-line">
                Get in touch <i>↗</i>
              </a>
            </div>
          </div>

          <div className="hero-foot mono">
            <span>
              <b className="dot" /> Busan, Korea · <Clock />
            </span>
            <span className="hide-sm">scroll ↓</span>
          </div>
        </section>

        <div className="marquee disp" aria-label={MARQUEE.join(", ")}>
          <div className="marquee-track" aria-hidden>
            {[...MARQUEE, ...MARQUEE].map((s, i) => (
              <span key={i}>{s}</span>
            ))}
          </div>
        </div>

        <section id="about" className="sec wrap">
          <p className="eyebrow mono">
            <b>01</b>
            <i>//</i> in one sentence
          </p>
          <div className="about-grid">
            <p className="statement lit">
              {words(STATEMENT[0])}
              <span className="acc">{words(STATEMENT[1])}</span>
            </p>
            <div className="codecard reveal" aria-label="My stack">
              <div className="codecard-bar">
                <b />
                <b />
                <b />
                <span>moses.config.ts</span>
              </div>
              <pre>
                <span className="k">export default</span> {"{"}
                {"\n  "}role: <span className="s">&quot;full-stack&quot;</span>,
                {"\n  "}base: <span className="s">&quot;Busan, KR&quot;</span>,
                {"\n  "}front: [<span className="s">&quot;Next.js&quot;</span>, <span className="s">&quot;React&quot;</span>, <span className="s">&quot;TypeScript&quot;</span>],
                {"\n  "}back: [<span className="s">&quot;Spring Boot&quot;</span>, <span className="s">&quot;Node.js&quot;</span>],
                {"\n  "}data: [<span className="s">&quot;PostgreSQL&quot;</span>, <span className="s">&quot;Supabase&quot;</span>],
                {"\n  "}ship: <span className="s">&quot;vercel --prod&quot;</span>,
                {"\n  "}<span className="c">{"// open to new projects"}</span>
                {"\n"}
                {"}"}
              </pre>
            </div>
          </div>
          <div className="stats">
            <div className="reveal">
              <strong className="disp"><Count to={projects.length} /></strong>
              <span className="mono">projects built</span>
            </div>
            <div className="reveal">
              <strong className="disp"><Count to={live} /></strong>
              <span className="mono">live on the web</span>
            </div>
            <div className="reveal">
              <strong className="disp"><Count to={techs} /></strong>
              <span className="mono">technologies shipped</span>
            </div>
          </div>
        </section>

        <WorkRail
          head={
            <div>
              <p className="eyebrow mono">
                <b>02</b>
                <i>//</i> selected work
              </p>
              <h2 className="h2 disp">
                Things I built
                <br />
                <span className="acc">and shipped.</span>
              </h2>
            </div>
          }
        >
          {projects.map((p, i) => {
            const link = p.demoUrl ?? p.githubUrl;
            const media = p.image ? (
              <img src={p.image} alt="" loading="lazy" />
            ) : (
              <div className="card-ph disp">{p.title}</div>
            );
            return (
              <article key={p.id} className="card">
                {link ? (
                  <a className="card-img" href={link} target="_blank" rel="noreferrer" aria-label={`Open ${p.title}`}>
                    {media}
                    <span className="card-open">Open ↗</span>
                  </a>
                ) : (
                  <div className="card-img">{media}</div>
                )}
                <div className="card-meta">
                  <span className="num mono">{pad(i + 1)}</span>
                  <h3 className="disp">{p.title}</h3>
                  {p.demoUrl ? (
                    <span className="badge live mono">● live</span>
                  ) : p.private ? (
                    <span className="badge mono">private</span>
                  ) : null}
                </div>
                <p>{p.description}</p>
                <ul className="tags">
                  {p.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <div className="card-links">
                  {p.demoUrl && (
                    <a href={p.demoUrl} target="_blank" rel="noreferrer">Live site ↗</a>
                  )}
                  {p.githubUrl && (
                    <a href={p.githubUrl} target="_blank" rel="noreferrer">GitHub ↗</a>
                  )}
                  {p.private && !p.githubUrl && <span className="dim">private repo</span>}
                </div>
              </article>
            );
          })}
          <a className="card-more disp" href={LINKS.github} target="_blank" rel="noreferrer">
            <span>
              More on
              <br />
              GitHub ↗
            </span>
          </a>
        </WorkRail>

        <section id="stack" className="sec wrap">
          <p className="eyebrow mono">
            <b>03</b>
            <i>//</i> what i work with
          </p>
          <h2 className="h2 disp reveal">
            Four layers,
            <br />
            <span className="acc">one developer.</span>
          </h2>
          <div className="rows">
            {STACK.map((s, i) => (
              <details key={s.title} className="row" open={i === 0}>
                <summary>
                  <span className="mono dim">{pad(i + 1)}</span>
                  <h3 className="disp">{s.title}</h3>
                  <span className="row-desc">{s.desc}</span>
                  <span className="row-plus" aria-hidden>+</span>
                </summary>
                <ul className="tags">
                  {s.items.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        </section>

        <section id="contact" className="sec wrap">
          <p className="eyebrow mono">
            <b>04</b>
            <i>//</i> say hello
          </p>
          <h2 className="h2 disp reveal">
            Let&apos;s build
            <br />
            <span className="acc">something.</span>
          </h2>
          <div className="contact-grid">
            <dl className="contact-list reveal">
              <div>
                <dt className="mono">email</dt>
                <dd>
                  <a href="mailto:moseskmcmmms@gmail.com">moseskmcmmms@gmail.com</a>
                </dd>
              </div>
              <div>
                <dt className="mono">phone</dt>
                <dd>
                  <a href="tel:+821075025846">+82 10-7502-5846</a>
                </dd>
              </div>
              <div>
                <dt className="mono">based in</dt>
                <dd>Busan, Korea</dd>
              </div>
              <div>
                <dt className="mono">elsewhere</dt>
                <dd className="socials">
                  <a href={LINKS.github} target="_blank" rel="noreferrer">GitHub ↗</a>
                  <a href={LINKS.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
                  <a href={LINKS.instagram} target="_blank" rel="noreferrer">Instagram ↗</a>
                  <a href={LINKS.facebook} target="_blank" rel="noreferrer">Facebook ↗</a>
                </dd>
              </div>
            </dl>
            <ContactForm />
          </div>
        </section>
      </main>

      <footer className="ftr wrap">
        <div className="ftr-cols">
          <div>
            <a href="#top" className="logo">
              <span className="logo-mark">M</span>moses<i>.</i>
            </a>
            <p>Full-stack developer in Busan. I build web products and keep them running.</p>
          </div>
          <div>
            <h4 className="mono">pages</h4>
            <ul>
              <li><a href="#top">Index</a></li>
              <li><a href="#about">About</a></li>
              <li><a href="#work">Work</a></li>
              <li><a href="#contact">Contact</a></li>
            </ul>
          </div>
          <div>
            <h4 className="mono">elsewhere</h4>
            <ul>
              <li><a href={LINKS.github} target="_blank" rel="noreferrer">GitHub</a></li>
              <li><a href={LINKS.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></li>
              <li><a href={LINKS.instagram} target="_blank" rel="noreferrer">Instagram</a></li>
            </ul>
          </div>
          <div>
            <h4 className="mono">say hello</h4>
            <ul>
              <li><a href="mailto:moseskmcmmms@gmail.com">moseskmcmmms@gmail.com</a></li>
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
          <span>Built with Next.js &amp; Postgres</span>
        </div>
      </footer>
    </div>
  );
}
