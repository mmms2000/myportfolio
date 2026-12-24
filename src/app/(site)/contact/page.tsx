import { Facebook, Github, Instagram, Linkedin } from "lucide-react";
import type { Metadata } from "next";
import { Clock, ContactForm, Copy } from "@/components/live";
import { Eyebrow, Lines } from "@/components/parts";
import { EMAIL, LINKS } from "@/lib/site.ts";

export const metadata: Metadata = { title: "Contact", description: "Contact Moses about a website, a booking system, live captions or another web project." };

const ICONS = { GitHub: Github, LinkedIn: Linkedin, Instagram, Facebook };
const FAQ = [
  ["Do you handle both front end and back end?", "Yes. I usually work with React or Next.js on the front end, and Spring Boot, Node.js or Next.js with PostgreSQL on the back end."],
  ["Can you build multilingual products?", "Yes. The BMF website runs in three, WIN ARENA in four, and WIN TRANS offers captions in 215."],
  ["Is your code available to review?", "Some of it. Marble Studio, Memory Mingle and this site are public on GitHub. The other repositories are private, so each project page explains my role and approach."],
  ["Where are you based?", "Busan, Korea (UTC+9)."],
  ["How is my message handled?", "It is delivered to my inbox through FormSubmit, a form service. This website does not store a copy."],
];

export default function Contact() {
  return (
    <section className="page wrap">
      <Eyebrow>contact</Eyebrow>
      <Lines as="h1" className="title" lines={["Discuss", "a project."]} />
      <div className="contact-grid">
        <ContactForm />
        <aside className="contact-side">
          <div className="box enter">
            <h2 className="mono">contact details</h2>
            <a className="box-mail" href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <Copy text={EMAIL} />
            <a className="dim" href="tel:+821075025846">+82 10-7502-5846</a>
          </div>
          <div className="box now enter">
            <h2 className="mono">local time in busan</h2>
            <p className="now-time disp"><Clock /></p>
            <p className="dim">Korea Standard Time, UTC+9</p>
          </div>
          <div className="faq">
            {FAQ.map(([q, a]) => (
              <details key={q} name="faq">
                <summary>{q}<span aria-hidden>+</span></summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
          <ul className="rounds">
            {Object.entries(LINKS).map(([name, href]) => {
              const Icon = ICONS[name as keyof typeof ICONS];
              return (
                <li key={name}>
                  <a href={href} target="_blank" rel="noreferrer" aria-label={name}><Icon size={20} /></a>
                </li>
              );
            })}
          </ul>
        </aside>
      </div>
    </section>
  );
}
