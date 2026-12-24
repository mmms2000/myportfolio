import { Go } from "@/components/go";
import { Clock, Count, Marquee, Relay, Typer, WorkRail } from "@/components/live";
import { Cta, Eyebrow, Lines, Timeline } from "@/components/parts";
import { caseOf, CASES, firstSentence, HIGHLIGHTS, isLive, nameOf, slugOf } from "@/lib/cases.ts";
import { listProjects } from "@/lib/db.ts";
import { pad, STACK } from "@/lib/site.ts";

const MARQUEE = ["Next.js", "React", "TypeScript", "Spring Boot", "PostgreSQL", "Supabase", "WebSocket", "Tailwind"];
const STATEMENT = [
  "I build web platforms for multilingual communities and organizations in Korea. I develop the interface, the server and the database, and keep improving each product",
  "after launch.",
];
// Every principle points at the project it can be checked in (key: see CASES).
const HABITS: [key: string, title: string, text: string][] = [
  ["winarena", "Reliable when it matters", "When votes arrive at the same moment, the interface, the server and the database each make sure only one ballot counts."],
  ["nbridge", "One connected workflow", "Booking, approval and door access run as a single process, from choosing a seat to receiving a digital key."],
  ["bmfmediahub", "Security at the data layer", "Access to every video and approval is enforced by database policies, not only by the interface."],
  ["wintrans", "Continuous improvement", "Since the first version, WIN TRANS has gained synchronized slides, spoken translation and a meeting mode."],
];

const words = (s: string) => s.split(" ").map((w, i) => <span key={i}>{w} </span>);

// Static page; the admin API revalidates it after every change.
export default async function Home() {
  const projects = await listProjects();
  const byKey = (key: string) => projects.find((p) => caseOf(p) === CASES[key]);

  return (
    <>
      <div className="hero-run">
        <section className="hero">
          <h1 className="hero-name disp" aria-label="Moses Myat Min Shwe">
            {"MOSES".split("").map((l, i) => (
              <span key={i} className={i === 0 || i === 4 ? "solid" : ""} style={{ "--i": i } as React.CSSProperties} aria-hidden>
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
              <span className="sel">I build software</span>
              <br />
              <span className="sel">that works across</span>
              <br />
              <span className="sel acc">languages.</span>
            </p>
          </div>
          <div className="hero-right">
            <Typer text="I'm Moses, a full-stack developer. I build real-time interpretation, booking, document and community platforms, from the interface to the database." />
            <div className="btns">
              <Go href="/work" className="btn btn-acc">
                View work <i>→</i>
              </Go>
              <Go href="/contact" className="btn btn-line">
                Contact me <i>↗</i>
              </Go>
            </div>
          </div>
          <div className="hero-foot mono">
            <span>
              <b className="dot" /> Busan, Korea · <Clock />
            </span>
            <span className="hide-sm">scroll ↓</span>
          </div>
        </section>
      </div>

      <Marquee items={MARQUEE} />

      <section id="about" className="sec wrap">
        <Eyebrow n="01">about</Eyebrow>
        <div className="about-grid">
          <p className="statement lit">
            {words(STATEMENT[0])}
            <span className="acc">{words(STATEMENT[1])}</span>
          </p>
          <Relay />
        </div>
        <div className="stats">
          <div className="reveal">
            <strong className="disp"><Count to={projects.length} /></strong>
            <span className="mono">projects</span>
          </div>
          <div className="reveal">
            <strong className="disp"><Count to={projects.filter(isLive).length} /></strong>
            <span className="mono">live online</span>
          </div>
          <div className="reveal">
            <strong className="disp"><Count to={CASES.wintrans.facts[0][0]} /></strong>
            <span className="mono">languages offered in WIN TRANS</span>
          </div>
        </div>
      </section>

      <WorkRail
        head={
          <div>
            <Eyebrow n="02">selected work</Eyebrow>
            <Lines lines={["Built, deployed", "and online."]} />
          </div>
        }
      >
        {projects.slice(0, 6).map((p, i) => (
          <article key={p.id} className="card">
            <Go href={`/work/${slugOf(p)}`} data-cursor="Open case">
              <div className="card-img">
                {p.image ? <img src={p.image} alt="" /> : <div className="card-ph disp">{p.title}</div>}
              </div>
              <div className="card-meta">
                <span className="num mono">{pad(i + 1)}</span>
                <h3 className="disp">{nameOf(p)[0]}</h3>
                {isLive(p) && <span className="badge live mono">● live</span>}
              </div>
              <p>{caseOf(p)?.lead ?? firstSentence(p.description)}</p>
            </Go>
          </article>
        ))}
        <Go className="card-more disp" href="/work">
          <span>
            All work
            <br />({projects.length}) →
          </span>
        </Go>
      </WorkRail>

      <section id="habits" className="sec wrap split">
        <div className="split-side">
          <Eyebrow n="03">how i work</Eyebrow>
          <Lines lines={["Four principles", "behind the work."]} />
          <Typer text="Each principle links to a project where you can see it applied." />
        </div>
        <ol className="habits">
          {HABITS.map(([key, title, text], i) => {
            const p = byKey(key);
            return (
              <li key={key}>
                <span className="mono dim">{pad(i + 1)}</span>
                <h3 className="disp">{title}</h3>
                <p>{text}</p>
                {p && (
                  <Go href={`/work/${slugOf(p)}`} className="tag" data-cursor="Open case">
                    {nameOf(p)[0]} →
                  </Go>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      <section id="stack" className="sec wrap">
        <Eyebrow n="04">technology</Eyebrow>
        <Lines lines={["The full stack,", "end to end."]} />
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

      <section id="timeline" className="sec wrap split">
        <div className="split-side">
          <Eyebrow n="05">timeline</Eyebrow>
          <Lines lines={["Recent projects", "by start date."]} />
          <Go href="/about" className="btn btn-line" style={{ marginTop: 28 }}>
            Full timeline <i>→</i>
          </Go>
        </div>
        <Timeline projects={projects} limit={5} />
      </section>

      <section id="receipts" className="sec wrap">
        <Eyebrow n="06">highlights</Eyebrow>
        <Lines lines={["What these", "products deliver."]} />
        <ul className="receipts">
          {HIGHLIGHTS.map(([key, title, text]) => {
            const p = byKey(key);
            return p ? (
              <li key={key} style={{ "--c": CASES[key].accent } as React.CSSProperties}>
                <Go href={`/work/${slugOf(p)}`} data-cursor="Open case">
                  <div>
                    <p>{title}</p>
                    <small>{text}</small>
                  </div>
                  <span className="mono">{nameOf(p)[0]} →</span>
                </Go>
              </li>
            ) : null;
          })}
        </ul>
      </section>

      <Cta />
    </>
  );
}
