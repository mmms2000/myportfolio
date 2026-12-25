"use client";

import { useEffect, useRef } from "react";

// "Collaborators" are AI agents. The first four also run on phones and are the
// faces in the header's live pill.
export const CURSORS = [
  ["Claude", "var(--coral)"],
  ["Codex", "var(--bone)"],
  ["Gemini", "var(--sky)"],
  ["Devin", "var(--mint)"],
  ["Manus", "var(--amber)"],
  ["Cursor", "var(--violet)"],
  ["Copilot", "var(--pink)"],
];

type Act = "color" | "select" | "circle" | "under" | "check" | "arrow" | "note";

// A comment and the point it is about, as fractions of the target's box.
type Note = [text: string, x: number, y: number];

// Comments on project screenshots, by image file name. Each one is about what
// is visible at that point. Projects without an entry simply get no comments.
const SHOTS: Record<string, Note[]> = {
  pluspresenter: [["chorus is live ✓", 0.28, 0.5], ["what the audience sees", 0.86, 0.33]],
  mims: [["days left, at a glance", 0.88, 0.565], ["sample data only ✓", 0.5, 0.565]],
  bmfmediahub: [["invite only, good", 0.56, 0.37], ["English or 한국어 ✓", 0.55, 0.81]],
  bmfweb: [["warm welcome", 0.53, 0.34], ["Sundays, 11:30 ✓", 0.23, 0.73]],
  marvelroulette: [["100 marbles, ready to roll", 0.48, 0.37], ["so many tracks", 0.2, 0.45]],
  winarena: [["one more to pick", 0.69, 0.8], ["4 languages ✓", 0.6, 0.05]],
  wintrans: [["five ways to talk", 0.21, 0.33], ["join by QR or code ✓", 0.76, 0.53]],
  winkorea: [["strong headline", 0.43, 0.53], ["free consult, easy to find", 0.14, 0.78]],
  winkoreavisa: [["one big Start button", 0.55, 0.82], ["photo in, paperwork out", 0.35, 0.63]],
  nbridge: [["nice study room", 0.45, 0.4], ["open till 10pm ✓", 0.27, 0.8]],
  easytongyeok: [["says what it does", 0.58, 0.49], ["한국어 / EN ✓", 0.93, 0.06]],
  project1: [["campfire night!", 0.54, 0.56], ["cute rocket", 0.82, 0.3]],
  project2: [["clear intro", 0.67, 0.45], ["yellow button pops", 0.48, 0.63]],
  project3: [["shooting stars!", 0.88, 0.24], ["hi Moses, again", 0.45, 0.42]],
};

// What cursors may do, and to what. Only spots on screen are used, so every
// section gets its own behaviour as you scroll. Moving things (marquee) and
// form fields are left out on purpose.
const SPOTS: { sel: string; acts: Act[]; notes?: Note[]; only?: RegExp }[] = [
  // index
  { sel: ".hero-photo img", acts: ["note"], notes: [["hi Moses!", 0.5, 0.68], ["nice glasses", 0.6, 0.34], ["backpack ready", 0.32, 0.72], ["clean cut-out ✓", 0.66, 0.2]] },
  { sel: ".hero-name .solid:first-child", acts: ["note", "under"], notes: [["keep the M white", 0.2, 0.88], ["nice and bold", 0.2, 0.88]] },
  { sel: ".hero-lines .sel", acts: ["select", "under"] },
  { sel: ".hero .btn", acts: ["circle"] },
  { sel: ".hero .btn:first-child", acts: ["note"], notes: [["start here", 0.6, 0.7]] },
  { sel: ".statement > span:not(.acc), .statement .acc > span", acts: ["circle", "select", "under"], only: /multilingual|interface|server|database|improving|launch/ },
  { sel: ".relay-in", acts: ["note"], notes: [["한국어 in", 0.6, 0.9]] },
  { sel: ".relay-out", acts: ["note"], notes: [["everyone gets their own", 0.55, 0.9]] },
  { sel: ".stats strong", acts: ["check", "select"] },
  { sel: ".h2 .acc", acts: ["select", "under", "circle"] },
  { sel: ".card-img", acts: ["note"] }, // see SHOTS
  { sel: ".card h3", acts: ["select", "under"] },
  { sel: ".habits h3", acts: ["under", "check"] },
  { sel: ".rules .tag", acts: ["circle", "arrow"] },
  { sel: ".row h3", acts: ["select", "check"] },
  { sel: ".row-desc", acts: ["under"] },
  { sel: ".row[open] .tags li", acts: ["circle"] },
  { sel: ".tl time", acts: ["circle"] },
  { sel: ".tl h3", acts: ["under", "select"] },
  { sel: ".round", acts: ["arrow"] },
  // page titles
  { sel: ".title .ln > span", acts: ["select", "under"] },
  { sel: ".title sup", acts: ["circle"] },
  // work
  { sel: ".chips button", acts: ["circle", "arrow"] },
  { sel: ".grid2 h2", acts: ["select", "under"] },
  // one project
  { sel: ".case-title .word", acts: ["under", "select"] },
  { sel: ".case-links a", acts: ["arrow", "circle"] },
  { sel: ".case-facts dd", acts: ["under"] },
  { sel: ".cover img", acts: ["note"] }, // see SHOTS
  { sel: ".steps h3", acts: ["check", "under"] },
  { sel: ".log time", acts: ["circle"] },
  { sel: ".next strong", acts: ["select", "circle"] },
  // about
  { sel: ".portrait img", acts: ["note"], notes: [["that's him", 0.55, 0.7], ["nice glasses", 0.6, 0.34]] },
  { sel: ".mini dd", acts: ["check", "circle"] },
  { sel: ".rules h3", acts: ["under", "select"] },
  { sel: ".toolbox h3", acts: ["under", "check"] },
  // contact
  { sel: ".form .btn", acts: ["arrow"] },
  { sel: ".box-mail", acts: ["under"] },
  { sel: ".copy", acts: ["arrow", "note"], notes: [["one click, copied", 0.8, 0.7]] },
  { sel: ".now-time", acts: ["circle", "note"], notes: [["Korea time", 0.3, 0.8]] },
  { sel: ".faq summary", acts: ["under"] },
  // footer
  { sel: ".ftr .logo", acts: ["circle"] },
  { sel: ".ftr-cols a:not(.logo)", acts: ["under"] },
  { sel: ".ftr-big", acts: ["select", "under"] },
];

// The outlined letters of the hero name get repainted together: one cursor selects
// them and suggests a colour, about five seconds later the next one disagrees.
const LETTERS = ".hero-name span:not(.solid)";
const PAINTS = [["gold", "var(--amber)"], ["green", "var(--mint)"], ["lime", "var(--acc)"], ["blue", "var(--sky)"], ["coral", "var(--coral)"], ["violet", "var(--violet)"], ["pink", "var(--pink)"]];
const IDEAS = ["I think # would look good", "how about #?", "let's try #", "# feels right"];
const REPLIES = ["no, # is better", "hmm, I'd go with #", "not that one. # ✓", "# suits it more"];
const PAINT_EVERY = 5000, BOX_MS = 700;
const faded = (el: Element) => +getComputedStyle(el).opacity < 0.7;

type Rect = { x: number; y: number; w: number; h: number };
const PAD = 6;
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const any = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const ease = (p: number) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);

// Block-level text is as wide as its column; measure the words instead.
// A selection box wraps the painted text exactly, so it takes the words' height too.
function rectOf(el: Element, act: Act): Rect {
  const r = el.getBoundingClientRect();
  if (act === "color") {
    const end = [...document.querySelectorAll(LETTERS)].at(-1)!.getBoundingClientRect(); // one box round all of them
    return { x: r.left, y: r.top, w: end.right - r.left, h: r.height };
  }
  if (act !== "select" && !el.matches("h2, h3, p, dd, strong, .row-desc, .ftr-big, .logo, .faq summary")) return { x: r.left, y: r.top, w: r.width, h: r.height };
  const range = document.createRange();
  range.selectNodeContents(el);
  const t = range.getBoundingClientRect();
  return act === "select" ? { x: t.left, y: t.top, w: t.width, h: t.height } : { x: t.left, y: r.top, w: t.width, h: r.height };
}

function fits(r: Rect, act: Act, px = 0, py = 0) {
  const W = innerWidth, H = innerHeight;
  if (!r.w || !r.h) return false;
  if (act === "note") {
    const x = r.x + px * r.w, y = r.y + py * r.h;
    return x > 12 && x < W - 12 && y > 80 && y < H - 80;
  }
  const right = act === "check" ? 42 : act === "arrow" ? 92 : PAD, below = act === "arrow" ? 64 : 10;
  return r.x >= PAD && r.x + r.w + right <= W && r.y >= 76 && r.y + r.h + below <= H;
}

const notesOf = (el: Element, notes?: Note[]) =>
  notes ?? SHOTS[(el.matches("img") ? el : el.querySelector("img"))?.getAttribute("src")?.match(/([^/]+)\.\w+$/)?.[1] ?? ""] ?? [];
// Side by side counts too: circles reach past the thing they go round.
const overlap = (a: Rect, b: Rect) => a.x < b.x + b.w + 24 && b.x < a.x + a.w + 24 && a.y < b.y + b.h && b.y < a.y + a.h;
// Would a name tag parked here sit on something people read?
const covers = (x: number, y: number) =>
  [8, 70].some((dx) => document.elementFromPoint(x + dx, y + 24)?.closest("h1, h2, h3, p, .typer, .statement, a, button, img, li, pre, dl, label, summary"));

// Hand-drawn strokes, in the target's own coordinates.
function stroke(act: Act, { w, h }: Rect) {
  if (act === "under") return `M-2 ${h + 4}Q${w * 0.45} ${h - 1} ${w + 4} ${h + 3}`;
  if (act === "check") return `M${w + 10} ${h * 0.5}l8 10l17 -25`;
  if (act === "arrow") return `M${w + 84} ${h + 52}Q${w + 70} ${h / 2 + 6} ${w + 12} ${h / 2}m13 -10l-13 10l14 9`; // from outside, head last
  const pts = Array.from({ length: 45 }, (_, i) => {
    const a = -2.1 + (i / 44) * (Math.PI * 2 + 0.4), k = 1 + (i / 44) * 0.06;
    return `${w / 2 + Math.cos(a) * (w / 2 + 12) * k} ${h / 2 + Math.sin(a) * (h / 2 + 8) * k}`;
  });
  return `M${pts.join("L")}`;
}

// Real text-selection paint behind the words, up to fraction p of the text.
// Browsers without the Highlight API just get the box.
function paint(id: string, el: Element, p: number) {
  if (typeof Highlight === "undefined") return;
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let left = Math.round(p * el.textContent!.length);
  const range = document.createRange();
  range.setStart(el, 0);
  for (let n = walk.nextNode() as Text | null; n; n = walk.nextNode() as Text | null) {
    range.setEnd(n, Math.min(left, n.length));
    if (left <= n.length) break;
    left -= n.length;
  }
  CSS.highlights.set(id, new Highlight(range));
}
const unpaint = (id: string) => {
  if (typeof Highlight !== "undefined") CSS.highlights.delete(id);
};

// The rule each cursor follows: travel to something on screen, do one thing to
// it, retreat to a margin, rest, repeat. Marks are re-anchored to their target
// every frame so they stay put while the page (or the work rail) moves.
function run(root: HTMLElement) {
  const now0 = performance.now();
  const all = [...root.children].map((g, i) => {
    const [cur, note, box, svg] = [...g.children] as [HTMLElement, HTMLElement, HTMLElement, SVGSVGElement];
    const x = i % 2 ? innerWidth * rand(0.8, 0.92) : innerWidth * rand(0.04, 0.12), y = innerHeight * (0.18 + i * 0.1);
    return {
      cur, note, box, svg,
      tag: cur.querySelector<HTMLElement>(".cur-tag")!, text: note.querySelector("span")!, dims: box.querySelector("span")!, path: svg.querySelector("path")!,
      name: CURSORS[i][0], hl: `cur-${i}`, phase: "rest" as "rest" | "go" | "act" | "leave",
      x, y, fx: x, fy: y, rx: x, ry: y, t0: 0, dur: 1, until: now0 + 500 + i * 450,
      el: null as Element | null, last: null as Element | null, r: null as Rect | null, act: "note" as Act,
      px: 0, py: 0, len: 0, msg: "", paint: "", p: 0, q: 0, markUntil: 0, tilt: 0, tw: 0, nw: 0, dx: x, dy: y, free: 1, depth: 1.2 + (i % 4) * 0.7,
    };
  });
  type S = (typeof all)[number];

  const status = (s: S, t: string) => {
    s.tag.textContent = t ? `${s.name} · ${t}` : s.name;
    s.tw = s.tag.offsetWidth;
    s.cur.classList.toggle("press", !!t);
  };
  const show = (s: S, o: string) => {
    if (s.act === "color") s.note.style.opacity = s.box.style.opacity = o;
    else (s.act === "note" ? s.note : s.act === "select" ? s.box : s.svg).style.opacity = o;
  };
  const drop = (s: S) => {
    if (s.el) show(s, "0");
    unpaint(s.hl);
    s.el = s.r = null;
  };
  // Where the pointer is, relative to the target, when the action is p done.
  const at = (s: S, r: Rect, p: number) => {
    if (s.act === "note") return [r.x + s.px * r.w, r.y + s.py * r.h];
    if (s.act === "select") return [r.x - PAD + (r.w + PAD * 2) * p, r.y - PAD + (r.h + PAD * 2) * p];
    if (s.act === "color") return [r.x - PAD + (r.w + PAD * 2) * p, r.y + r.h + PAD - (r.h + PAD * 2) * p]; // ends at the top, clear of the face
    const q = s.path.getPointAtLength(s.len * p);
    return [r.x + q.x, r.y + q.y];
  };
  const go = (s: S, phase: "go" | "leave", x: number, y: number, now: number) => {
    Object.assign(s, { phase, fx: s.x, fy: s.y, t0: now, dur: clamp(500 + Math.hypot(x - s.x, y - s.y) * 0.6, 600, 1200) });
  };
  const leave = (s: S, on: S[], now: number) => {
    // of a few margin spots, one far from everybody else and preferably empty
    const best = Array.from({ length: 10 }, () => {
      const x = innerWidth * (Math.random() < 0.5 ? rand(0.03, 0.12) : rand(0.8, 0.93)), y = innerHeight * rand(0.16, 0.86);
      return { x, y, d: Math.min(...on.map((o) => (o === s ? 1e4 : Math.hypot(o.rx - x, o.ry - y)))) - (covers(x, y) ? 160 : 0) };
    }).sort((a, b) => b.d - a.d)[0];
    s.rx = best.x;
    s.ry = best.y;
    go(s, "leave", best.x, best.y, now);
  };
  const say = (s: S, note: Note) => {
    [s.msg, s.px, s.py] = note;
    s.text.textContent = s.msg;
    s.nw = s.note.offsetWidth + 4;
    s.text.textContent = "";
  };
  // Send somebody new to the letters; every other visit disagrees with the last one.
  const repaint = (on: S[], now: number) => {
    const el = document.querySelector<HTMLElement>(LETTERS), r = el && rectOf(el, "color");
    const free = on.filter((s) => s !== painter && (s.phase === "rest" || s.phase === "leave"));
    if (!r || faded(el) || !fits(r, "color") || !free.length) return;
    const reply = !!el.style.color && arguing && now - paintedAt < PAINT_EVERY * 2;
    const [name, paint] = any(PAINTS.filter(([, c]) => c !== el.style.color));
    const s = free.find((o) => !o.el) ?? any(free);
    drop(s);
    Object.assign(s, { el, r, act: "color", paint, p: 0, q: 0 });
    painter = s;
    say(s, [any(reply ? REPLIES : IDEAS).replace("#", name), 1, 0]);
    const [x, y] = at(s, r, 0);
    go(s, "go", x, y, now);
  };
  const pick = (s: S, on: S[], now: number) => {
    drop(s);
    const typing = on.filter((o) => o.act === "note" && (o.phase === "go" || o.phase === "act")).length;
    const marked = on.filter((o) => o.el && o.r);
    const options = SPOTS.flatMap(({ sel, acts, notes, only }) => {
      const els = [...document.querySelectorAll(sel)].flatMap((el) => {
        if (el === s.last || marked.some((o) => o.el === el) || (only && !only.test(el.textContent!)) || !el.checkVisibility()) return [];
        const ways = acts.flatMap((act): { el: Element; r: Rect; act: Act; note?: Note }[] => {
          const r = rectOf(el, act);
          if (act !== "note") return fits(r, act) && !marked.some((o) => o.act !== "note" && overlap(o.r!, r)) ? [{ el, r, act }] : [];
          if (typing >= (innerWidth < 700 ? 1 : 3)) return [];
          return notesOf(el, notes).filter((n) => !said.includes(n[0]) && fits(r, act, n[1], n[2])).map((note) => ({ el, r, act, note }));
        });
        return ways.length ? [any(ways)] : [];
      });
      return els.length ? [any(els)] : [];
    });
    if (!options.length) return leave(s, on, now);
    const o = any(options);
    s.el = s.last = o.el;
    s.r = o.r;
    s.act = o.act;
    s.p = s.q = 0;
    if (o.note) {
      say(s, o.note);
      said = [s.msg, ...said].slice(0, 2); // nobody repeats what was just said
    } else if (o.act !== "select") {
      s.path.setAttribute("d", stroke(o.act, o.r));
      s.len = s.path.getTotalLength();
      s.path.style.strokeDasharray = `${s.len}`;
    }
    const [x, y] = at(s, o.r, 0);
    go(s, "go", x, y, now);
  };

  let painter: S | null = null, arguing = false, paintedAt = -1e4, paintAt = now0 + 2200;
  let raf = 0, said: string[] = [], scrolledAt = -1e4, settled = true, last = now0, sy = scrollY, vel = 0, sway = 0;
  // Nobody keeps resting when the page starts or stops moving.
  const wake = (now: number) => all.forEach((s) => (s.until = Math.min(s.until, now + rand(0, 500))));
  const onScroll = () => {
    scrolledAt = performance.now();
    if (settled) wake(scrolledAt);
    settled = false;
  };

  const frame = () => {
    raf = requestAnimationFrame(frame);
    const now = performance.now(), W = innerWidth;
    const on = W < 700 ? all.slice(0, 4) : all; // the CSS hides the rest
    if (on !== all) all.slice(4).forEach((s) => s.el && drop(s));
    if (!settled && now - scrolledAt > 140) {
      settled = true;
      wake(now);
    }
    // smoothed scroll speed, in px per 60 Hz frame whatever the display runs at
    const dt = clamp(now - last, 1, 50);
    vel += (((scrollY - sy) / dt) * 16.7 - vel) * (1 - Math.exp(-dt / 220));
    sway += (clamp(vel, -12, 12) * dt) / 16.7 / 160; // capped, or a fast scroll turns it into a shake
    last = now;
    sy = scrollY;
    // Changing page: every mark fades at once, the pointers themselves carry on.
    const leaving = document.documentElement.dataset.curtain === "in";
    for (const s of on) {
      if (!s.el || (s.el.isConnected && !leaving && !(s.act === "color" && faded(s.el)))) continue;
      drop(s);
      status(s, "");
      if (s.phase === "go" || s.phase === "act") Object.assign(s, { phase: "rest", rx: s.x, ry: s.y, t0: now, until: now + rand(200, 700) });
    }
    on.forEach((s) => (s.r = s.el && rectOf(s.el, s.act)));

    if (!leaving && now > paintAt && !(painter?.el && painter.act === "color" && (painter.phase === "go" || painter.phase === "act"))) {
      paintAt = now + 250; // looks again soon if the letters are off screen or nobody is free
      repaint(on, now);
    }

    for (const s of on) {
      const busy = s.phase === "go" || s.phase === "act";
      if (busy && !(s.r && fits(s.r, s.act, s.px, s.py))) {
        drop(s);
        status(s, "");
        Object.assign(s, { phase: "rest", rx: s.x, ry: s.y, t0: now, until: now + rand(0, 200) });
      } else if (!busy && s.el && now > s.markUntil) drop(s);
      if (s.phase === "rest" && now > s.until && !leaving) pick(s, on, now);

      const p = clamp((now - s.t0) / s.dur, 0, 1), e = ease(p);
      if (s.phase === "rest") {
        const a = Math.min(1, (now - s.t0) / 900); // drift, eased in from where it stopped
        s.x = s.rx + Math.sin(now / 1100 + s.depth * 9) * 12 * a;
        s.y = s.ry + Math.cos(now / 1400 + s.depth * 7) * 10 * a;
      } else if (s.phase === "act") {
        const ms = p * s.dur;
        s.p = s.act === "color" ? ease(Math.min(1, ms / BOX_MS)) : e;
        s.q = s.act === "color" ? clamp((ms - BOX_MS - 150) / (s.dur - BOX_MS - 150), 0, 1) : p;
        if (s.act === "color" && s.p === 1 && s.paint) {
          document.querySelectorAll<HTMLElement>(LETTERS).forEach((l) => {
            l.style.color = s.paint;
            l.style.webkitTextStrokeColor = "transparent";
          });
          s.paint = "";
          arguing = !arguing || now - paintedAt > PAINT_EVERY * 2;
          paintedAt = now;
          paintAt = now + PAINT_EVERY - BOX_MS - 800; // 800: about what the trip takes
          status(s, "typing");
          s.note.style.opacity = "1";
        }
        [s.x, s.y] = at(s, s.r!, s.p);
        if (s.act === "select") paint(s.hl, s.el!, s.p);
        if (p === 1) {
          s.markUntil = now + rand(2200, 4200);
          status(s, "");
          s.note.classList.add("sent");
          leave(s, on, now);
        }
      } else {
        const [tx, ty] = s.phase === "go" ? at(s, s.r!, 0) : [s.rx, s.ry];
        s.x = s.fx + (tx - s.fx) * e;
        s.y = s.fy + (ty - s.fy) * e;
        if (p === 1 && s.phase === "leave") {
          s.phase = "rest";
          s.t0 = now;
          s.until = now + rand(600, 2200);
        } else if (p === 1) {
          s.phase = "act";
          s.t0 = now;
          s.dur = s.act === "note" ? 500 + s.msg.length * 75 : s.act === "color" ? BOX_MS + 250 + s.msg.length * 45 : s.act === "check" ? 450 : 900;
          s.note.classList.remove("sent");
          status(s, s.act === "note" ? "typing" : s.act === "select" || s.act === "color" ? "" : "drawing");
          if (s.act === "color") {
            on.forEach((o) => o !== s && o.act === "color" && drop(o)); // one opinion at a time
            s.box.style.opacity = "1";
          } else show(s, "1");
          s.box.classList.toggle("paint", s.act === "color");
        }
      }

      // Pointers belong to the screen, not the page: scrolling only nudges the ones
      // that are not busy on a mark, and lets them swing back.
      s.free += ((s.phase === "act" ? 0 : s.phase === "go" ? 1 - e : 1) - s.free) * 0.2;
      const x = clamp(s.x + Math.sin(sway + s.depth * 5) * Math.min(1, Math.abs(vel) / 12) * 34 * s.free, 4, W - 20);
      const y = clamp(s.y - clamp(vel * s.depth, -24, 24) * s.free, 70, innerHeight - 40);
      s.tilt += (clamp((x - s.dx) * 0.7 + (y - s.dy) * 0.5, -16, 16) - s.tilt) * 0.15;
      s.dx = x;
      s.dy = y;
      s.cur.style.transform = `translate3d(${x}px,${y}px,0)`;
      s.tag.style.transform = `translateX(${x + 18 + s.tw > W ? -s.tw - 14 : 0}px) rotate(${s.tilt}deg)`;
      if (!s.r) continue;
      if (s.act === "note" || s.act === "color") {
        s.note.style.transform = `translate3d(${clamp(s.r.x + s.px * s.r.w + 12, 8, W - s.nw - 8)}px,${s.r.y + s.py * s.r.h + 40}px,0)`;
        const t = s.msg.slice(0, Math.ceil(s.q * s.msg.length));
        if (s.text.textContent !== t) s.text.textContent = t;
      }
      if (s.act === "select" || s.act === "color") {
        const w = (s.r.w + PAD * 2) * s.p, h = (s.r.h + PAD * 2) * s.p;
        s.box.style.transform = `translate3d(${s.r.x - PAD}px,${s.act === "color" ? s.r.y + s.r.h + PAD - h : s.r.y - PAD}px,0)`;
        s.box.style.width = `${w}px`;
        s.box.style.height = `${h}px`;
        const t = `${Math.round(w)} × ${Math.round(h)}`;
        if (s.dims.textContent !== t) s.dims.textContent = t;
      } else if (s.act !== "note") {
        s.svg.style.transform = `translate3d(${s.r.x}px,${s.r.y}px,0)`;
        s.path.style.strokeDashoffset = `${s.len * (1 - s.p)}`;
      }
    }
  };

  all.forEach((s) => status(s, ""));
  addEventListener("scroll", onScroll, { passive: true, capture: true }); // capture: the mobile rail scrolls itself
  raf = requestAnimationFrame(frame);
  return () => {
    cancelAnimationFrame(raf);
    all.forEach((s) => unpaint(s.hl));
    document.querySelectorAll<HTMLElement>(LETTERS).forEach((el) => (el.style.color = el.style.webkitTextStrokeColor = ""));
    removeEventListener("scroll", onScroll, { capture: true });
  };
}

export function Cursors() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => run(root.current!), []);
  return (
    <div ref={root} className="cursors" aria-hidden>
      {CURSORS.map(([name, color]) => (
        <div key={name} style={{ "--c": color } as React.CSSProperties}>
          <div className="cur">
            <svg width="16" height="18" viewBox="0 0 16 18">
              <path d="M1 1l13 6.5-5.6 1.6L5.6 16z" />
            </svg>
            <span className="cur-tag">{name}</span>
          </div>
          <div className="cur-msg">
            <b>{name[0]}</b>
            <span />
            <i className="caret" />
          </div>
          <div className="cur-box">
            <i /><i /><i /><i />
            <span />
          </div>
          <svg className="cur-ink">
            <path />
          </svg>
        </div>
      ))}
    </div>
  );
}

// The visitor's own name tag. Stays when the others are switched off.
export function You() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    const el = ref.current!;
    let mx = -200, my = -200, x = -200, y = -200, raf = 0;
    const onMove = (e: PointerEvent) => {
      mx = e.clientX;
      my = e.clientY;
      const hit = (e.target as Element).closest?.<HTMLElement>("a, button, summary, .pills label");
      el.textContent = hit ? (hit.dataset.cursor ?? "Click") : "You";
    };
    const loop = () => {
      x += (mx - x) * 0.2;
      y += (my - y) * 0.2;
      el.style.transform = `translate3d(${x + 14}px,${y + 18}px,0)`;
      raf = requestAnimationFrame(loop);
    };
    addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", onMove);
    };
  }, []);
  return (
    <div ref={ref} className="you" aria-hidden>
      You
    </div>
  );
}
