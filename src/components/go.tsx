"use client";

import Lenis from "lenis";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

// Set while the curtain is mounted. Returns true when it took over the click.
let travel: ((href: string) => boolean) | null = null;
let lenis: Lenis | null = null;

const COVER = 420, HOLD = 350, LIFT = 600; // ms; COVER and LIFT match .curtain in globals.css
const wordOf = (href: string) => {
  const s = href.split("/").pop()!;
  return !s ? "Index" : /^\d+$/.test(s) ? "Case" : s.replaceAll("-", " ");
};
const toTop = (behavior: ScrollBehavior) => {
  if (lenis) lenis.scrollTo(0, { immediate: behavior === "instant", force: true });
  else scrollTo({ top: 0, behavior });
};

// Internal link that changes page behind the curtain. onNavigate only fires for
// plain clicks, so new-tab and modified clicks keep working.
export function Go({ href, ...rest }: Omit<React.ComponentProps<typeof Link>, "href"> & { href: string }) {
  return <Link {...rest} href={href} onNavigate={(e) => travel?.(href) && e.preventDefault()} />;
}

export function Curtain() {
  const path = usePathname(), router = useRouter();
  const [word, setWord] = useState("");
  const bail = useRef(0);

  useEffect(() => {
    const root = document.documentElement, calm = matchMedia("(prefers-reduced-motion: reduce)");
    let push = 0;
    if (matchMedia("(hover: hover) and (pointer: fine)").matches && !calm.matches) lenis = new Lenis({ autoRaf: true, lerp: 0.085, wheelMultiplier: 0.95 });
    const onPop = () => lenis?.reset(); // the browser restores the position itself
    addEventListener("popstate", onPop);
    travel = (href) => {
      if (root.dataset.curtain === "in") return true;
      if (href === location.pathname) {
        toTop(calm.matches ? "instant" : "smooth");
        return true;
      }
      if (calm.matches) return false;
      setWord(wordOf(href));
      root.dataset.curtain = "in";
      lenis?.stop();
      push = window.setTimeout(() => router.push(href), COVER);
      bail.current = window.setTimeout(() => location.assign(href), 8000);
      return true;
    };
    return () => {
      travel = null;
      clearTimeout(push);
      clearTimeout(bail.current);
      removeEventListener("popstate", onPop);
      delete root.dataset.curtain;
      lenis?.destroy();
      lenis = null;
    };
  }, [router]);

  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.curtain !== "in") return;
    clearTimeout(bail.current);
    let done = 0;
    const lift = window.setTimeout(() => {
      lenis?.start();
      toTop("instant");
      root.dataset.curtain = "out";
      done = window.setTimeout(() => delete root.dataset.curtain, LIFT);
    }, HOLD);
    return () => {
      clearTimeout(lift);
      clearTimeout(done);
      if (root.dataset.curtain === "out") delete root.dataset.curtain;
    };
  }, [path]);

  return (
    <div className="curtain" aria-hidden>
      <span className="disp">{word}</span>
      <small className="mono">moving the cursors over…</small>
    </div>
  );
}
