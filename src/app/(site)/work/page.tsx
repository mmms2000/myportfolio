import type { Metadata } from "next";
import { WorkGrid } from "@/components/live";
import { Cta, Eyebrow, Lines } from "@/components/parts";
import { caseOf, firstSentence, isLive, KINDS, nameOf, slugOf, yearOf } from "@/lib/cases.ts";
import { listProjects } from "@/lib/db.ts";

export const metadata: Metadata = { title: "Work", description: "Projects by Moses Myat Min Shwe: what each one does, how it was built, and who it is for." };

export default async function Work() {
  const projects = await listProjects();
  const live = projects.filter(isLive).length;
  return (
    <>
      <section className="page wrap">
        <Eyebrow>portfolio</Eyebrow>
        <Lines as="h1" className="title" lines={["Work"]}>
          <sup className="mono">{projects.length}</sup>
        </Lines>
        <p className="page-sub enter">
          {live} of these projects are live online.
          <br />
          Each case study covers the requirements, the approach and key figures.
        </p>
        <WorkGrid
          kinds={[...KINDS]}
          items={projects.map((p) => ({
            slug: slugOf(p),
            name: nameOf(p)[0],
            image: p.image,
            kind: caseOf(p)?.kind,
            meta: [caseOf(p)?.kind, yearOf(p)].filter(Boolean).join(" · "),
            text: caseOf(p)?.lead ?? firstSentence(p.description),
          }))}
        />
      </section>
      <Cta />
    </>
  );
}
