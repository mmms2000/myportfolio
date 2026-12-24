"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { CURSORS, Cursors, You } from "./cursors";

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
const FACES = CURSORS.slice(0, 4).map(([name, color]) => [name[0], color]);

export function Header({ live }: { live: number }) {
  const [open, setOpen] = useState(false);
  // null until mounted; then the visitor's last choice, else off for reduced motion
  const [on, setOn] = useState<boolean | null>(null);
  useEffect(() => {
    const saved = localStorage.getItem("cursors");
    setOn(saved ? saved === "on" : !reduced());
  }, []);
  const toggle = () => {
    localStorage.setItem("cursors", on ? "off" : "on");
    setOn(!on);
  };
  return (
    <>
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
        <button type="button" className="live-pill" aria-pressed={on !== false} title={on === false ? "Show live cursors" : "Hide live cursors"} onClick={toggle}>
          <span className="faces" aria-hidden>
            {FACES.map(([l, c]) => (
              <b key={c} style={{ background: c }}>{l}</b>
            ))}
          </span>
          <span className="dot" />
          {on === false ? "Cursors off" : `${live} live`}
          <span className="sr-only">, live cursors</span>
        </button>
        <button className="menu-btn" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
    </header>
    {on && <Cursors />}
    <You />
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

// The ticker runs faster the faster you scroll, then coasts back.
export function Marquee({ items }: { items: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0, y = scrollY, t = 0, rate = 1;
    const step = (now: number) => {
      const slide = ref.current!.getAnimations()[0]; // none with reduced motion
      if (!slide) return void (raf = 0);
      const dt = Math.max(1, Math.min(50, now - t));
      rate += (1 + Math.min(14, (Math.abs(scrollY - y) / dt) * 6) - rate) * (1 - Math.exp(-dt / 220));
      y = scrollY;
      t = now;
      const idle = rate < 1.02;
      slide.playbackRate = idle ? 1 : rate;
      raf = idle ? 0 : requestAnimationFrame(step);
    };
    const onScroll = () => {
      if (raf) return;
      t = performance.now() - 16;
      rate = Math.max(rate, 1.05);
      raf = requestAnimationFrame(step);
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div className="marquee disp" aria-label={items.join(", ")}>
      <div ref={ref} className="marquee-track" aria-hidden>
        {[...items, ...items].map((s, i) => (
          <span key={i}>{s}</span>
        ))}
      </div>
    </div>
  );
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
    // The rail glides after the scroll position and leans into its own speed.
    let x = -1, last = 0;
    const update = (now: number) => {
      const goal = Math.min(dist, Math.max(0, -o.getBoundingClientRect().top));
      const dt = Math.max(1, Math.min(50, now - last)), from = x < 0 ? goal : x;
      last = now;
      x = from + (goal - from) * (1 - Math.exp(-dt / 110));
      const done = Math.abs(goal - x) < 0.3;
      if (done) x = goal;
      const lean = done ? 0 : Math.max(-5, Math.min(5, (goal - x) * 0.02));
      tr.style.transform = `translate3d(${-x}px,0,0) skewX(${-lean}deg)`;
      setBar(dist ? x / dist : 0);
      raf = done ? 0 : requestAnimationFrame(update);
    };
    const measure = () => {
      dist = Math.max(0, tr.scrollWidth - tr.clientWidth);
      o.style.height = `calc(100vh + ${dist}px)`;
      onScroll();
    };
    const onScroll = () => {
      if (raf) return;
      last = performance.now() - 16;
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
