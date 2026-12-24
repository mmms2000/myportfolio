"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

type Hints = { getHighEntropyValues?: (keys: string[]) => Promise<{ model?: string }> };

// Browsers load pages ahead of a click; those only count once someone actually sees them.
const seen = () =>
  new Promise<void>((done) => {
    const check = () => {
      if (document.visibilityState !== "visible") return;
      document.removeEventListener("visibilitychange", check);
      done();
    };
    document.addEventListener("visibilitychange", check);
    check();
  });

let last: string | null = null; // outside the component, so a remount isn't mistaken for a new arrival

// Tells /api/visit about each page view; shown in /admin/visitors.
export function Visit() {
  const path = usePathname();
  useEffect(() => {
    if (last === path || navigator.webdriver) return;
    const entry = last === null;
    last = path;
    const { search } = location;
    (async () => {
      await seen();
      const hints = (navigator as Navigator & { userAgentData?: Hints }).userAgentData;
      const model = (await hints?.getHighEntropyValues?.(["model"]).catch(() => null))?.model;
      await fetch("/api/visit", {
        method: "POST",
        keepalive: true, // still sent if they leave straight away
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path, entry, search, model, touch: navigator.maxTouchPoints > 1, referrer: document.referrer }),
      });
    })().catch(() => {}); // counting must never disturb the page
  }, [path]);
  return null;
}
