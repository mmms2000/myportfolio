// Used in the browser too, so nothing from node: here.

// null: they left before it could be measured, or the visit is older than this feature
export function duration(s: number | null): string {
  if (s === null) return "–";
  if (s < 60) return `${s}s`;
  return s < 3600 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`;
}

// What /admin/visitors counts, for the given days only. Each breakdown counts people, not page views.
const PARTS = ["source", "device", "country", "city", "browser", "path"] as const;
type Part = (typeof PARTS)[number];
type Counted = { id: string; visits: number; stays: (Record<Exclude<Part, "path">, string | null> & { pages: { day: string; path: string }[] })[] };
export function summarise(people: Counted[], days: string[]) {
  const daily = new Map(days.map((d) => [d, { people: new Set<string>(), views: 0 }]));
  const parts = Object.fromEntries(PARTS.map((k) => [k, new Map<string, Set<string>>()])) as Record<Part, Map<string, Set<string>>>;
  const seen = new Set<string>();
  let views = 0, back = 0;
  for (const v of people) {
    for (const s of v.stays) for (const p of s.pages) {
      const d = daily.get(p.day);
      if (!d) continue;
      d.people.add(v.id); d.views++; views++;
      if (!seen.has(v.id)) { seen.add(v.id); if (v.visits > 1) back++; }
      for (const k of PARTS) {
        const name = k === "path" ? p.path : s[k];
        if (name === null) continue;
        if (!parts[k].has(name)) parts[k].set(name, new Set());
        parts[k].get(name)!.add(v.id);
      }
    }
  }
  const top = (k: Part) => [...parts[k]].map(([name, who]) => ({ name, n: who.size })).sort((a, b) => b.n - a.n || (a.name < b.name ? -1 : 1)).slice(0, 8);
  return {
    seen, views, back,
    daily: [...daily].map(([day, d]) => ({ day, visitors: d.people.size, views: d.views })),
    top: Object.fromEntries(PARTS.map((k) => [k, top(k)])) as Record<Part, { name: string; n: number }[]>,
  };
}
