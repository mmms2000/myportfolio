import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Go } from "@/components/go";
import { Count } from "@/components/live";
import { Cta, Eyebrow, Letters } from "@/components/parts";
import { caseOf, firstSentence, isLive, month, nameOf, slugOf, yearOf } from "@/lib/cases.ts";
import { listProjects } from "@/lib/db.ts";
import { pad } from "@/lib/site.ts";

type Props = { params: Promise<{ slug: string }> };

const find = async (params: Props["params"]) => {
  const { slug } = await params, projects = await listProjects();
  return { projects, i: projects.findIndex((p) => slugOf(p) === slug) };
};

export const generateStaticParams = async () => (await listProjects()).map((p) => ({ slug: slugOf(p) }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { projects, i } = await find(params);
  return i < 0 ? {} : { title: nameOf(projects[i])[0], description: caseOf(projects[i])?.lead ?? firstSentence(projects[i].description) };
}

export default async function CasePage({ params }: Props) {
  const { projects, i } = await find(params);
  if (i < 0) notFound();
  const p = projects[i], c = caseOf(p), next = projects[(i + 1) % projects.length];
  const [name, sub] = nameOf(p);

  return (
    <div style={{ "--c": c?.accent ?? "var(--acc)" } as React.CSSProperties}>
      <section className="page wrap">
        <Go href="/work" className="back mono">← All work</Go>
        <Eyebrow n={pad(i + 1)}>{[c?.kind, yearOf(p)].filter(Boolean).join(" · ") || "project"}</Eyebrow>
        <Letters text={name} />
        <div className="case-sum enter">
          {sub && <p className="case-sub">{sub}</p>}
          <p>{p.description}</p>
        </div>
        <dl className="case-facts">
          {c && (
            <>
              <div><dt className="mono">role</dt><dd>{c.role}</dd></div>
              <div><dt className="mono">started</dt><dd>{month(c.start)}</dd></div>
            </>
          )}
          <div><dt className="mono">technology</dt><dd>{p.tags.slice(0, 3).join(", ") || "-"}</dd></div>
          <div>
            <dt className="mono">links</dt>
            <dd className="case-links">
              {isLive(p) && <a href={p.demoUrl!} target="_blank" rel="noreferrer">Live site ↗</a>}
              {p.githubUrl ? <a href={p.githubUrl} target="_blank" rel="noreferrer">Code ↗</a> : <span className="dim">{p.private ? "Private code" : ""}</span>}
            </dd>
          </div>
        </dl>
        {p.image && (
          <div className="cover">
            <img src={p.image} alt={`Screenshot of ${name}`} />
          </div>
        )}
      </section>

      {c && (
        <>
          <section className="sec wrap">
            <p className="lead lit">{c.lead.split(" ").map((w, k) => <span key={k}>{w} </span>)}</p>
            <div className="case-cols">
              <div className="reveal">
                <h2 className="mono">requirements</h2>
                <p>{c.needs}</p>
              </div>
              <div>
                <h2 className="mono">approach</h2>
                <ol className="steps">
                  {c.steps.map(([title, text], k) => (
                    <li key={title} className="reveal">
                      <span className="mono">{pad(k + 1)}</span>
                      <h3>{title}</h3>
                      <p>{text}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </section>

          <section className="sec wrap case-cols">
            <h2 className="mono">milestones</h2>
            <ol className="log">
              {c.log.map(([date, text]) => (
                <li key={date + text}>
                  <time className="mono" dateTime={date}>{date}</time>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </section>

          {c.facts.length > 0 && (
            <section className="wrap">
              <div className="stats case-nums">
                {c.facts.map(([n, suffix, label]) => (
                  <div key={label} className="reveal">
                    <strong className="disp"><Count to={n} />{suffix}</strong>
                    <span className="mono">{label}</span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      <section className="sec wrap">
        <ul className="tags">{p.tags.map((t) => <li key={t}>{t}</li>)}</ul>
      </section>

      {next !== p && (
        <Go href={`/work/${slugOf(next)}`} className="next" data-cursor="Next case">
          <span className="mono">next project</span>
          {next.image && <img src={next.image} alt="" loading="lazy" />}
          <strong className="disp">{nameOf(next)[0]}</strong>
        </Go>
      )}
      <Cta />
    </div>
  );
}
