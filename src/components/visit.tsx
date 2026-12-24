"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

type Hints = { getHighEntropyValues?: (keys: string[]) => Promise<{ model?: string }> };
type View = { id: string; saved: Promise<unknown>; ms: number; since: number; told: number };

// Outside the component, so a remount isn't mistaken for a new arrival.
let last: string | null = null;
let view: View | null = null;

const visible = () => document.visibilityState === "visible";

// keepalive: still sent if they leave straight away. Counting must never disturb the page, so errors are dropped.
const send = (method: string, body: object) =>
  fetch("/api/visit", { method, keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => {});

// Browsers load pages ahead of a click; those only count once someone actually sees them.
const seen = () =>
  new Promise<void>((done) => {
    const check = () => {
      if (!visible()) return;
      document.removeEventListener("visibilitychange", check);
      done();
    };
    document.addEventListener("visibilitychange", check);
    check();
  });

async function record(path: string, entry: boolean, search: string, id: string) {
  const hints = (navigator as Navigator & { userAgentData?: Hints }).userAgentData;
  const model = (await hints?.getHighEntropyValues?.(["model"]).catch(() => null))?.model;
  await send("POST", { view: id, path, entry, search, model, touch: navigator.maxTouchPoints > 1, referrer: document.referrer });
}

// Stops the clock and saves how long the page has been on screen so far.
function pause() {
  const v = view;
  if (!v) return;
  if (v.since) v.ms += performance.now() - v.since;
  v.since = 0;
  const seconds = Math.round(v.ms / 1000);
  if (seconds <= v.told) return;
  v.told = seconds;
  v.saved.then(() => send("PATCH", { view: v.id, seconds }));
}
function resume() {
  if (view && !view.since && visible()) view.since = performance.now();
}
const flip = () => (visible() ? resume() : pause());

// Tells /api/visit about each page view and the time spent on it; shown in /admin/visitors.
export function Visit() {
  const path = usePathname();
  useEffect(() => {
    if (last === path || navigator.webdriver) return;
    const entry = last === null;
    last = path;
    const { search } = location;
    pause();
    view = null;
    seen().then(() => {
      if (last !== path) return;
      const id = crypto.randomUUID();
      view = { id, saved: record(path, entry, search, id), ms: 0, since: performance.now(), told: 0 };
    });
  }, [path]);
  useEffect(() => {
    document.addEventListener("visibilitychange", flip);
    addEventListener("pagehide", pause);
    addEventListener("pageshow", resume);
    return () => {
      document.removeEventListener("visibilitychange", flip);
      removeEventListener("pagehide", pause);
      removeEventListener("pageshow", resume);
    };
  }, []);
  return null;
}
