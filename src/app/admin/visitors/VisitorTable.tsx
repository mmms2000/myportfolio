"use client";

import { useRef, useState } from "react";

// Already formatted on the server, so the browser's locale can't change it.
export type Row = {
  id: string;
  last: string;
  first: string;
  from: string;
  place: string;
  device: string;
  browser: string;
  visits: number;
  views: number;
  spent: string;
  stays: { time: string; from: string; spent: string; views: number; pages: { time: string; path: string; spent: string }[] }[];
};

// One row per visitor. Hover, focus or tap a row for their latest visits.
export function VisitorTable({ rows }: { rows: Row[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<{ row: Row; at: React.CSSProperties } | null>(null);
  // on whichever side of the row has more room
  const show = (row: Row, el: HTMLElement) => {
    const r = el.closest("tr")!.getBoundingClientRect(), b = box.current!.getBoundingClientRect();
    setOpen({ row, at: r.top + r.bottom > innerHeight ? { bottom: b.bottom - r.top + 4 } : { top: r.bottom - b.top + 4 } });
  };
  // and never past the edge of the screen
  const fit = (el: HTMLDivElement | null) => {
    if (!el) return;
    el.style.translate = "";
    const r = el.getBoundingClientRect();
    el.style.translate = `0 ${Math.max(8 - r.top, Math.min(0, innerHeight - 8 - r.bottom))}px`;
  };
  const v = open?.row;
  return (
    <div ref={box} className="relative" onMouseLeave={() => setOpen(null)} onKeyDown={(e) => e.key === "Escape" && setOpen(null)}>
      <div className="overflow-x-auto">
        <table className="w-full whitespace-nowrap text-left text-sm">
          <thead>
            <tr className="text-muted-foreground">
              {["Last visit (Seoul)", "Visits", "Came from", "Place", "Device", "Pages", "Time spent"].map((h) => <th key={h} className="pb-2 pr-5 font-medium">{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} onMouseEnter={(e) => show(r, e.currentTarget)} onClick={(e) => show(r, e.currentTarget)}
                className={`border-t [&>td]:py-2 [&>td]:pr-5 ${v?.id === r.id ? "bg-secondary" : ""}`}>
                <td className="tabular-nums">
                  <button type="button" aria-expanded={v?.id === r.id} aria-controls="visitor-detail"
                    onFocus={(e) => show(r, e.currentTarget)} onBlur={() => setOpen(null)}>{r.last}</button>
                </td>
                <td className="tabular-nums">{r.visits}</td>
                <td>{r.from}</td>
                <td>{r.place}</td>
                <td>{r.device}</td>
                <td className="tabular-nums">{r.views}</td>
                <td className="tabular-nums">{r.spent}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div id="visitor-detail" role="status">
        {v && (
          <div ref={fit} className="pointer-events-none absolute right-0 z-20 w-96 max-w-full rounded-md border bg-background p-4 text-sm shadow-lg" style={open.at}>
            <p className="font-semibold">{v.device}</p>
            <p className="text-muted-foreground">{v.browser}</p>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 [&>dt]:text-muted-foreground">
              <dt>Place</dt><dd>{v.place}</dd>
              <dt>Visits</dt><dd>{v.visits}</dd>
              <dt>First visit</dt><dd>{v.first}</dd>
            </dl>
            <ol className="mt-3 space-y-3 border-t pt-3 tabular-nums">
              {v.stays.map((s, i) => (
                <li key={i}>
                  <p className="flex gap-3 font-medium">
                    <span className="min-w-0 flex-1 truncate">{s.time} · {s.from}</span>
                    {i > 0 && <span className="font-normal text-muted-foreground">{s.views} {s.views === 1 ? "page" : "pages"}</span>}
                    <span>{s.spent}</span>
                  </p>
                  {/* pages of the latest visit only, so the card fits beside its row */}
                  {i === 0 && <ul className="mt-1 space-y-0.5 text-muted-foreground">
                    {s.pages.map((p, j) => (
                      <li key={j} className="flex gap-3"><span>{p.time}</span><span className="min-w-0 flex-1 truncate">{p.path}</span><span>{p.spent}</span></li>
                    ))}
                    {s.views > s.pages.length && <li>and {s.views - s.pages.length} more</li>}
                  </ul>}
                </li>
              ))}
              {v.visits > v.stays.length && <li className="text-muted-foreground">and {v.visits - v.stays.length} more {v.visits - v.stays.length === 1 ? "visit" : "visits"}</li>}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
