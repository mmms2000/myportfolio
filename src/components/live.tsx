"use client";

import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { EMAIL, LINKS } from "@/lib/site.ts";
import { CURSORS, Cursors, You } from "./cursors";
import { Go } from "./go";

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
  ["01", "Index", "/"],
  ["02", "Work", "/work"],
  ["03", "About", "/about"],
  ["04", "Contact", "/contact"],
];
const FACES = CURSORS.slice(0, 4).map(([name, color]) => [name[0], color]);

export function Header({ live }: { live: number }) {
  const path = usePathname();
  const bar = useRef<HTMLElement>(null);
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

  // Out of the way going down, back as a floating bar going up.
  useEffect(() => {
    let y = scrollY; // where the current direction started
    const onScroll = () => {
      const at = bar.current!.dataset.at, d = scrollY - y;
      if (at === "away" ? d > 0 : at === "up" && d < 0) y = scrollY;
      if (Math.abs(scrollY - y) < 60 && scrollY > 40) return; // a short turn is not a change of mind
      bar.current!.dataset.at = scrollY <= 40 ? "top" : d > 0 ? "away" : "up";
      y = scrollY;
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onResize = () => innerWidth >= 900 && setOpen(false);
    root.style.overflow = "hidden";
    addEventListener("keydown", onKey);
    addEventListener("resize", onResize);
    return () => {
      root.style.overflow = "";
      removeEventListener("keydown", onKey);
      removeEventListener("resize", onResize);
    };
  }, [open]);

  const links = NAV.map(([n, label, href], i) => (
    <Go
      key={href}
      href={href}
      style={{ "--i": i } as React.CSSProperties}
      aria-current={path === href ? "page" : href !== "/" && path.startsWith(href) ? "true" : undefined}
      onClick={() => path === href && setOpen(false)}
    >
      <small>{n}</small>
      {label}
    </Go>
  ));

  return (
    <>
      <header ref={bar} className={open ? "hdr open" : "hdr"} data-at="top">
        <Go href="/" className="logo" aria-label="Moses, home">
          <span className="logo-mark">M</span>moses<i>.</i>
        </Go>
        <nav className="nav" aria-label="Main">{links}</nav>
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
      <div className={open ? "menu open" : "menu"} inert={!open} data-lenis-prevent>
        <nav className="disp" aria-label="Menu">{links}</nav>
        <div className="menu-foot">
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
          <p>
            {Object.entries(LINKS).map(([name, href]) => (
              <a key={name} href={href} target="_blank" rel="noreferrer">{name}</a>
            ))}
          </p>
        </div>
      </div>
      {on && <Cursors />}
      <You />
    </>
  );
}

// Types itself out once it is on screen, then the frame goes away. The full text
// is always in the DOM (sr-only + a hidden ghost that reserves the height), so
// nothing jumps and nothing is lost without JS.
export function Typer({ text }: { text: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(text.length);
  useEffect(() => {
    if (reduced()) return;
    setN(0);
    let i = 0, id = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        id = window.setTimeout(() => {
          id = window.setInterval(() => {
            setN(++i);
            if (i >= text.length) clearInterval(id);
          }, 26);
        }, 700);
      },
      { threshold: 0.4 },
    );
    io.observe(ref.current!);
    return () => {
      io.disconnect();
      clearInterval(id); // timeouts and intervals share ids
    };
  }, [text]);
  return (
    <div ref={ref} className={n < text.length ? "typer" : "typer done"}>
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

// What WIN TRANS does, in small: one sentence in, one translation per language out.
const HEARD = "오늘도 와 주셔서 감사합니다.";
const READ = [["English", "Thank you for coming today."], ["Tiếng Việt", "Cảm ơn bạn đã đến hôm nay."], ["中文", "感谢您今天的到来。"], ["မြန်မာ", "ဒီနေ့ လာပေးတဲ့အတွက် ကျေးဇူးတင်ပါတယ်။"]];
const STAGES = ["Speak", "Translate", "Read"];

export function Relay() {
  const ref = useRef<HTMLElement>(null);
  const [step, setStep] = useState(2); // the finished picture, until it can play
  useEffect(() => {
    if (reduced()) return;
    let id = 0;
    const io = new IntersectionObserver(([e]) => {
      clearInterval(id);
      if (!e.isIntersecting) return;
      setStep(0);
      id = window.setInterval(() => setStep((s) => (s + 1) % 4), 1900); // 3 = hold the last one
    }, { threshold: 0.4 });
    io.observe(ref.current!);
    return () => {
      io.disconnect();
      clearInterval(id);
    };
  }, []);
  const s = Math.min(step, 2);
  return (
    <figure ref={ref} className="relay reveal" data-step={s}>
      <ol className="relay-chips mono" aria-hidden>
        {STAGES.map((t, i) => (
          <li key={t} className={i === s ? "on" : ""}>{t}</li>
        ))}
      </ol>
      <p className="relay-in" lang="ko">{HEARD}</p>
      <div className="relay-wave" aria-hidden>
        {Array.from({ length: 28 }, (_, i) => (
          <i key={i} style={{ "--i": i, "--h": `${30 + ((i * 37) % 70)}%` } as React.CSSProperties} />
        ))}
      </div>
      <ul className="relay-out">
        {READ.map(([lang, t], i) => (
          <li key={lang} style={{ "--i": i } as React.CSSProperties}>
            <span className="mono">{lang}</span>
            {t}
          </li>
        ))}
      </ul>
      <figcaption className="mono">How WIN TRANS works</figcaption>
    </figure>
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
      const slide = ref.current?.getAnimations()[0]; // none with reduced motion, or after leaving the page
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
// On phones a sideways swipe moves it too. Very low screens and reduced motion
// get a native swipeable scroll-snap row.
export function WorkRail({ head, children }: { head: React.ReactNode; children: React.ReactNode }) {
  const outer = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [pin, setPin] = useState(false);

  useEffect(() => {
    const mq = matchMedia("(min-height: 520px) and (prefers-reduced-motion: no-preference)");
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
    // The rail glides just behind the scroll position. Keep it close and upright: a
    // longer glide or a tilt swings the wrong way when the scroll turns around.
    // Images are wiped open as their card comes in: from the right once pinned,
    // and with the section on the way there.
    const shots = [...tr.querySelectorAll<HTMLElement>(".card-img")];
    const wipe = () => {
      const up = (innerHeight - o.getBoundingClientRect().top) / innerHeight;
      for (const el of shots) {
        const p = Math.min((innerWidth - el.getBoundingClientRect().left) / (innerWidth * 0.3), (up - 0.35) * 2);
        el.style.setProperty("--in", String(Math.max(0, Math.min(1, p))));
      }
    };
    let x = -1, last = 0;
    const update = (now: number) => {
      const goal = Math.min(dist, Math.max(0, -o.getBoundingClientRect().top));
      const dt = Math.max(1, Math.min(50, now - last)), from = x < 0 ? goal : x;
      last = now;
      x = from + (goal - from) * (1 - Math.exp(-dt / 70));
      const done = Math.abs(goal - x) < 0.3;
      if (done) x = goal;
      tr.style.transform = `translate3d(${-x}px,0,0)`;
      setBar(dist ? x / dist : 0);
      wipe();
      raf = done ? 0 : requestAnimationFrame(update);
    };
    const measure = () => {
      dist = Math.max(0, tr.scrollWidth - tr.clientWidth);
      o.style.height = `calc(100svh + ${dist}px)`;
      onScroll();
    };
    const onScroll = () => {
      if (raf) return;
      last = performance.now() - 16;
      raf = requestAnimationFrame(update);
    };
    // The track is touch-action: pan-y, so only sideways swipes arrive here.
    let px = 0, pt = 0, speed = 0, held = false;
    const down = (e: PointerEvent) => {
      held = e.pointerType === "touch" && e.isPrimary;
      px = e.clientX;
      pt = e.timeStamp;
      speed = 0;
    };
    const move = (e: PointerEvent) => {
      if (!held) return;
      const d = px - e.clientX;
      speed = d / Math.max(1, e.timeStamp - pt);
      px = e.clientX;
      pt = e.timeStamp;
      scrollBy({ top: d, behavior: "instant" });
    };
    const up = (e: PointerEvent) => {
      if (held && Math.abs(speed) > 0.2 && e.timeStamp - pt < 80) scrollBy({ top: speed * 260, behavior: "smooth" });
      held = false;
    };
    const drop = () => void (held = false); // the browser took over for a vertical scroll
    tr.addEventListener("pointerdown", down);
    tr.addEventListener("pointermove", move);
    tr.addEventListener("pointerup", up);
    tr.addEventListener("pointercancel", drop);
    const ro = new ResizeObserver(measure);
    ro.observe(tr);
    addEventListener("resize", measure);
    addEventListener("scroll", onScroll, { passive: true });
    measure();
    return () => {
      ro.disconnect();
      tr.removeEventListener("pointerdown", down);
      tr.removeEventListener("pointermove", move);
      tr.removeEventListener("pointerup", up);
      tr.removeEventListener("pointercancel", drop);
      removeEventListener("resize", measure);
      removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
      o.style.height = "";
      tr.style.transform = "";
      shots.forEach((el) => el.style.removeProperty("--in"));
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

const NEEDS = ["Website", "Booking system", "Live captions", "Voting or events", "Document automation", "Other"];
const BUDGETS = ["$100–$500", "$500–$1k", "$1k–$5k", "$5k+", "Not sure yet"];

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget, body = new FormData(form);
    body.set("need", body.getAll("need").join(", ") || "-"); // one line in the email
    setStatus("sending");
    try {
      const res = await fetch(FORM_ENDPOINT, { method: "POST", headers: { Accept: "application/json" }, body });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };
  const pills = (type: "checkbox" | "radio", name: string, options: string[]) => (
    <div className="pills">
      {options.map((o) => (
        <label key={o}>
          <input type={type} name={name} value={o} />
          <span>{o}</span>
        </label>
      ))}
    </div>
  );
  return (
    <form className="form" onSubmit={onSubmit}>
      <input type="hidden" name="_subject" value="Portfolio contact form" />
      <div className="form-two">
        <label className="field">
          <span className="mono">your name</span>
          <input name="name" required autoComplete="name" />
        </label>
        <label className="field">
          <span className="mono">your email</span>
          <input type="email" name="email" required autoComplete="email" />
        </label>
      </div>
      <fieldset>
        <legend className="mono">services needed (select all that apply)</legend>
        {pills("checkbox", "need", NEEDS)}
      </fieldset>
      <fieldset>
        <legend className="mono">budget (USD)</legend>
        {pills("radio", "budget", BUDGETS)}
      </fieldset>
      <label className="field">
        <span className="mono">project details: users, goals and current problems</span>
        <textarea name="message" required rows={5} data-lenis-prevent />
      </label>
      <button type="submit" className="btn btn-acc" disabled={status === "sending"}>
        {status === "sending" ? "Sending..." : "Send message"} <i>→</i>
      </button>
      <p className="form-msg" role="status">
        {status === "sent" && <span className="acc">Thank you. Your message has been sent.</span>}
        {status === "error" && <span style={{ color: "var(--coral)" }}>Your message could not be sent. Please email me at {EMAIL}.</span>}
      </p>
    </form>
  );
}

export function Copy({ text }: { text: string }) {
  const [label, setLabel] = useState("Copy address");
  const copy = () =>
    navigator.clipboard.writeText(text).then(
      () => {
        setLabel("Copied");
        setTimeout(() => setLabel("Copy address"), 1800);
      },
      () => setLabel("Select it above"), // clipboard blocked
    );
  return (
    <button type="button" className="tag copy" onClick={copy} aria-live="polite">
      {label}
    </button>
  );
}

type Item = { slug: string; name: string; image: string | null; kind?: string; meta: string; text: string };

// The filter lives in ?type= so a filtered list can be shared.
export function WorkGrid({ items, kinds }: { items: Item[]; kinds: string[] }) {
  const [kind, setKind] = useState("");
  useEffect(() => {
    const t = new URLSearchParams(location.search).get("type");
    if (t && kinds.includes(t)) setKind(t);
  }, [kinds]);
  const choose = (k: string) => {
    setKind(k);
    history.replaceState(history.state, "", k ? `?type=${encodeURIComponent(k)}` : location.pathname);
  };
  const shown = items.filter((p) => !kind || p.kind === kind);
  return (
    <>
      <div className="chips enter" role="group" aria-label="Filter by type">
        {["", ...kinds].map((k) => (
          <button key={k} type="button" aria-pressed={kind === k} onClick={() => choose(k)}>
            {k || "All"} <small>{k ? items.filter((p) => p.kind === k).length : items.length}</small>
          </button>
        ))}
      </div>
      <ul className="grid2" key={kind}>
        {shown.map((p) => (
          <li key={p.slug}>
            <Go href={`/work/${p.slug}`} data-cursor="Open case">
              <div className="card-img">{p.image ? <img src={p.image} alt="" /> : <div className="card-ph disp">{p.name}</div>}</div>
              <div className="card-meta">
                <span className="num mono">{String(items.indexOf(p) + 1).padStart(2, "0")}</span>
                <h2 className="disp">{p.name}</h2>
                <span className="badge mono">{p.meta}</span>
              </div>
              <p>{p.text}</p>
            </Go>
          </li>
        ))}
      </ul>
    </>
  );
}
