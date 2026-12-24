"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// Busan time. Set after mount so the static HTML never disagrees with the client.
export function Clock() {
  const [t, setT] = useState("--:--");
  useEffect(() => {
    const f = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Seoul", hour: "2-digit", minute: "2-digit" });
    const tick = () => setT(f.format(new Date()));
    tick();
    const id = setInterval(tick, 15_000);
    return () => clearInterval(id);
  }, []);
  return <>{t}</>;
}

const NAV = [
  ["01", "Index", "#top"],
  ["02", "About", "#about"],
  ["03", "Work", "#work"],
  ["04", "Stack", "#stack"],
  ["05", "Contact", "#contact"],
];
const FACES: [string, string][] = [["R", "var(--sky)"], ["N", "var(--bone)"], ["P", "var(--mint)"], ["S", "var(--amber)"]];

export function Header({ live }: { live: number }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="hdr">
      <a href="#top" className="logo">
        <span className="logo-mark">M</span>moses<i>.</i>
      </a>
      <nav className={open ? "nav open" : "nav"} onClick={() => setOpen(false)}>
        {NAV.map(([n, label, href]) => (
          <a key={href} href={href}>
            <small>{n}</small>
            {label}
          </a>
        ))}
      </nav>
      <div className="hdr-meta">
        <span className="mono dim hide-sm">
          Busan <Clock />
        </span>
        <span className="live-pill" title={`${live} projects live on the web`}>
          <span className="faces" aria-hidden>
            {FACES.map(([l, c]) => (
              <b key={l} style={{ background: c }}>{l}</b>
            ))}
          </span>
          <span className="dot" />
          {live} live
        </span>
        <button className="menu-btn" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
    </header>
  );
}

// "Collaborators" are the stack itself. Positions are fractions of the viewport.
const CURSORS = [
  { name: "React", color: "var(--sky)", x: 0.1, y: 0.2, msgs: ["props down, events up"] },
  { name: "Next.js", color: "var(--bone)", x: 0.24, y: 0.5 },
  { name: "Postgres", color: "var(--mint)", x: 0.8, y: 0.28, msgs: ["add an index?", "query 4ms ✓"] },
  { name: "Spring", color: "var(--amber)", x: 0.86, y: 0.62 },
  { name: "TypeScript", color: "var(--violet)", x: 0.56, y: 0.16 },
  { name: "Vercel", color: "var(--coral)", x: 0.66, y: 0.72, msgs: ["deployed ✓", "preview ready"] },
  { name: "Supabase", color: "var(--pink)", x: 0.36, y: 0.8 },
];

export function Cursors() {
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const you = useRef<HTMLDivElement>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (reduced()) return;
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    let mx = -200, my = -200, yx = -200, yy = -200;
    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
    };
    if (fine) addEventListener("pointermove", onMove, { passive: true });
    let raf = 0;
    // ponytail: summed sines, not noise - deterministic, no state, good enough to look alive
    const loop = (ms: number) => {
      const s = ms / 1000, w = innerWidth, h = innerHeight;
      refs.current.forEach((el, i) => {
        if (!el) return;
        const dx = Math.sin(s * (0.21 + i * 0.03) + i * 1.7) * 0.07 + Math.sin(s * (0.53 + i * 0.04) + i) * 0.02;
        const dy = Math.cos(s * (0.17 + i * 0.025) + i * 2.3) * 0.07 + Math.sin(s * (0.47 + i * 0.03) + i * 0.5) * 0.02;
        el.style.transform = `translate3d(${dx * w}px,${dy * h}px,0)`;
      });
      if (fine && you.current) {
        yx += (mx - yx) * 0.2;
        yy += (my - yy) * 0.2;
        you.current.style.transform = `translate3d(${yx + 14}px,${yy + 18}px,0)`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const id = setInterval(() => setTick((n) => n + 1), 3400);
    return () => {
      cancelAnimationFrame(raf);
      clearInterval(id);
      removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <>
      <div className="cursors" aria-hidden>
        {CURSORS.map((c, i) => (
          <div
            key={c.name}
            ref={(el) => {
              refs.current[i] = el;
            }}
            className="cur"
            style={{ left: `${c.x * 100}%`, top: `${c.y * 100}%` }}
          >
            <svg width="16" height="18" viewBox="0 0 16 18">
              <path d="M1 1l13 6.5-5.6 1.6L5.6 16z" fill={c.color} stroke="#0b0c0a" strokeWidth="1.2" strokeLinejoin="round" />
            </svg>
            <span className="cur-tag" style={{ background: c.color }}>{c.name}</span>
            {c.msgs && (tick + i) % 3 !== 0 && (
              <span key={tick} className="cur-msg">{c.msgs[tick % c.msgs.length]}</span>
            )}
          </div>
        ))}
      </div>
      <div ref={you} className="you" aria-hidden>
        You
      </div>
    </>
  );
}

// Types itself out once. The full text is always in the DOM (sr-only + a hidden
// ghost that reserves the height), so nothing jumps and nothing is lost without JS.
export function Typer({ text }: { text: string }) {
  const [n, setN] = useState(text.length);
  useEffect(() => {
    if (reduced()) return;
    setN(0);
    let i = 0, id = 0;
    const start = setTimeout(() => {
      id = window.setInterval(() => {
        setN(++i);
        if (i >= text.length) clearInterval(id);
      }, 26);
    }, 900);
    return () => {
      clearTimeout(start);
      clearInterval(id);
    };
  }, [text]);
  return (
    <div className="typer">
      <span className="typer-tag" aria-hidden>typing</span>
      <p>
        <span className="sr-only">{text}</span>
        <span className="ghost" aria-hidden>{text}</span>
        <span className="typed" aria-hidden>
          {text.slice(0, n)}
          <i className="caret" />
        </span>
      </p>
    </div>
  );
}

// Counts up when scrolled into view. Renders the real number first.
export function Count({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current!;
    if (reduced() || el.getBoundingClientRect().top < innerHeight) return;
    el.textContent = "0";
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const step = (t: number) => {
          const p = Math.min(1, (t - t0) / 1200);
          el.textContent = String(Math.round(to * (1 - (1 - p) ** 3)));
          if (p < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      el.textContent = String(to);
    };
  }, [to]);
  return <span ref={ref}>{to}</span>;
}

// Vertical scroll drives a horizontal rail while the section is pinned.
// Only on wide, mouse-driven screens without reduced motion; everyone else
// gets a native swipeable scroll-snap row.
export function WorkRail({ head, children }: { head: React.ReactNode; children: React.ReactNode }) {
  const outer = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [pin, setPin] = useState(false);

  useEffect(() => {
    const mq = matchMedia("(min-width: 900px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const sync = () => setPin(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const o = outer.current!, tr = track.current!;
    let dist = 0, raf = 0;
    const setBar = (p: number) => bar.current && (bar.current.style.transform = `scaleX(${p})`);
    if (!pin) {
      o.style.height = "";
      tr.style.transform = "";
      const onTrack = () => setBar(tr.scrollLeft / Math.max(1, tr.scrollWidth - tr.clientWidth));
      tr.addEventListener("scroll", onTrack, { passive: true });
      onTrack();
      return () => tr.removeEventListener("scroll", onTrack);
    }
    const update = () => {
      const p = dist ? Math.min(1, Math.max(0, -o.getBoundingClientRect().top / dist)) : 0;
      tr.style.transform = `translate3d(${-p * dist}px,0,0)`;
      setBar(p);
    };
    const measure = () => {
      dist = Math.max(0, tr.scrollWidth - tr.clientWidth);
      o.style.height = `calc(100vh + ${dist}px)`;
      update();
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    const ro = new ResizeObserver(measure);
    ro.observe(tr);
    addEventListener("resize", measure);
    addEventListener("scroll", onScroll, { passive: true });
    measure();
    return () => {
      ro.disconnect();
      removeEventListener("resize", measure);
      removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
      o.style.height = "";
      tr.style.transform = "";
    };
  }, [pin]);

  return (
    <section id="work" ref={outer} className={pin ? "work pinned" : "work"}>
      <div className="work-pin">
        <div className="wrap work-head">
          {head}
          <div className="work-note">
            <span className="work-bar">
              <span ref={bar} />
            </span>
          </div>
        </div>
        <div ref={track} className="track">
          {children}
        </div>
      </div>
    </section>
  );
}

// ponytail: FormSubmit needs no account and no backend - swap the email for the
// alias string it mails you after the first submit if scrapers become a problem
const FORM_ENDPOINT = "https://formsubmit.co/ajax/moseskmcmmms@gmail.com";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus("sending");
    try {
      const res = await fetch(FORM_ENDPOINT, { method: "POST", headers: { Accept: "application/json" }, body: new FormData(form) });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };
  return (
    <form className="form reveal" onSubmit={onSubmit}>
      <input type="hidden" name="_subject" value="Portfolio contact form" />
      <label>
        <span className="mono">your name</span>
        <input name="name" required autoComplete="name" placeholder="Jane Doe" />
      </label>
      <label>
        <span className="mono">your email</span>
        <input type="email" name="email" required autoComplete="email" placeholder="jane@company.com" />
      </label>
      <label>
        <span className="mono">message</span>
        <textarea name="message" required placeholder="Hi Moses, I'd like to talk about..." />
      </label>
      <div className="btns" style={{ marginTop: 4 }}>
        <button type="submit" className="btn btn-acc" disabled={status === "sending"}>
          {status === "sending" ? "Sending..." : "Send message"} <i>→</i>
        </button>
      </div>
      {status === "sent" && <p className="form-msg acc">Thanks! Your message is on its way.</p>}
      {status === "error" && (
        <p className="form-msg" style={{ color: "var(--coral)" }}>
          Something went wrong. Please email me directly at moseskmcmmms@gmail.com.
        </p>
      )}
    </form>
  );
}
