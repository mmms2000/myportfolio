"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const RISING = ".reveal, .h2 .ln > span, .habits li, .tl li, .log li, .rules li, .grid2 .card-img, .cover img, .row, .ftr-big";

// Browsers without scroll-driven CSS (iPhones before iOS 26, Firefox) would show a still page.
// There, things rise once as they come into view. Everywhere else globals.css does it.
export function Reveal() {
  const path = usePathname();
  useEffect(() => {
    if (CSS.supports("animation-timeline: view()") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver((seen) => {
      for (const { target, isIntersecting, boundingClientRect: r } of seen) {
        if (!isIntersecting) continue;
        io.unobserve(target);
        if (r.top > innerHeight / 2) // not what is already on screen when the page opens
          target.animate({ opacity: [0, 1], translate: ["0 60px", "0 0"] }, { duration: 900, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
      }
    });
    document.querySelectorAll(RISING).forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [path]);
  return null;
}
