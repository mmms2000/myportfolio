import { createHmac } from "node:crypto";

// What one page view becomes. No IP address and no full referrer URL is ever kept.
export type VisitInput = {
  visitor: string;
  path: string;
  source: string | null; // null: moved here from another page of this site
  medium: string | null;
  campaign: string | null;
  country: string | null;
  region: string | null;
  city: string | null;
  device: string;
  os: string;
  browser: string;
};
export type Visit = Omit<VisitInput, "visitor"> & { id: string; at: Date };

export const TZ = "Asia/Seoul";
// (?<!cu): CUBOT is a phone brand
const BOT = /(?<!cu)bot|crawl|spider|slurp|headless|lighthouse|external|inspection|googleother|scrap|vercel|preview|curl|wget|python|axios|node/i;

const text = (v: unknown, max = 80) => (typeof v === "string" ? v.replace(/[\x00-\x1f\x7f]/g, "").trim().slice(0, max) : "") || null;
const first = (s: string, table: [RegExp, string][]) => table.find(([re]) => re.test(s))?.[1];

// In-app browsers name themselves, which also tells the source when the referrer is missing.
const APPS: [RegExp, string][] = [
  [/Instagram/, "Instagram"], [/FBA[NV]\//, "Facebook"], [/KAKAOTALK/i, "KakaoTalk"], [/\bLine\//, "LINE"], [/NAVER\(/, "Naver"],
];
const BROWSERS: [RegExp, string][] = [
  ...APPS, [/Edg(e|A|iOS)?\//, "Edge"], [/Whale\//, "Whale"], [/SamsungBrowser/, "Samsung Internet"], [/OPR\//, "Opera"],
  [/Firefox|FxiOS/, "Firefox"], [/Chrome|CriOS/, "Chrome"], [/Safari/, "Safari"],
];
const SYSTEMS: [RegExp, string][] = [
  [/iPhone|iPad|iPod/, "iOS"], [/Android/, "Android"], [/Windows/, "Windows"], [/CrOS/, "ChromeOS"], [/Mac OS X/, "macOS"], [/Linux/, "Linux"],
];
const SITES: [RegExp, string][] = [
  [/(^|\.)instagram\.com$|^ig$/, "instagram"], [/(^|\.)facebook\.com$|^fb$/, "facebook"], [/(^|\.)linkedin\.com$|^lnkd\.in$/, "linkedin"],
  [/(^|\.)github\.com$/, "github"], [/^t\.co$|(^|\.)x\.com$|(^|\.)twitter\.com$/, "x"], [/^google\.[a-z.]+$/, "google"], [/(^|\.)naver\.com$/, "naver"],
];

// Safari only ever says "iPhone"; the Instagram and Facebook apps add Apple's model code.
const IPHONES: Record<string, string> = {
  "11,2": "XS", "11,4": "XS Max", "11,6": "XS Max", "11,8": "XR", "12,1": "11", "12,3": "11 Pro", "12,5": "11 Pro Max", "12,8": "SE (2nd)",
  "13,1": "12 mini", "13,2": "12", "13,3": "12 Pro", "13,4": "12 Pro Max", "14,2": "13 Pro", "14,3": "13 Pro Max", "14,4": "13 mini", "14,5": "13",
  "14,6": "SE (3rd)", "14,7": "14", "14,8": "14 Plus", "15,2": "14 Pro", "15,3": "14 Pro Max", "15,4": "15", "15,5": "15 Plus",
  "16,1": "15 Pro", "16,2": "15 Pro Max", "17,1": "16 Pro", "17,2": "16 Pro Max", "17,3": "16", "17,4": "16 Plus", "17,5": "16e",
  "18,1": "17 Pro", "18,2": "17 Pro Max", "18,3": "17", "18,4": "Air", "18,5": "17e", "19,2": "18 Pro",
};

export function deviceOf(ua: string, hint: string | null): string {
  const code = ua.match(/iPhone(\d+,\d+)/)?.[1];
  if (code) return IPHONES[code] ? `iPhone ${IPHONES[code]}` : `iPhone (${code})`;
  if (/iPhone/.test(ua)) return "iPhone";
  if (/iPad/.test(ua)) return "iPad";
  if (/Android/.test(ua)) {
    // Chrome hides the model behind "K" and offers it as a client hint instead.
    // The Instagram app lists it again: "Android (34/14; 480dpi; 1080x2340; samsung; SM-S911N; ..."
    const model = ua.match(/Android \(\d+\/[^;)]*;[^;)]*;[^;)]*;[^;)]*; ([^;)]+)/)?.[1]
      ?? ua.match(/Android [\d.]+; (?:[a-z]{2}[-_][a-zA-Z]{2}; )?([^;)]+?)(?: Build\/[^;)]*)?[;)]/)?.[1];
    return hint ?? (model && !/^(K|Mobile|Tablet|wv)$/.test(model) ? text(model)! : "Android");
  }
  return first(ua, [[/Windows/, "Windows PC"], [/CrOS/, "Chromebook"], [/Mac OS X/, "Mac"], [/Linux/, "Linux PC"]]) ?? "Unknown";
}

function sourceOf(ua: string, utm: string | null, referrer: string | null, host: string | null): string | null {
  const named = (s: string) => first(s, SITES) ?? s;
  if (utm) return named(utm.toLowerCase());
  let from = "";
  try {
    from = new URL(referrer ?? "").host.toLowerCase();
  } catch {}
  if (from && from === host) return null;
  if (from) return named(from.replace(/^www\./, "")).slice(0, 80);
  return first(ua, APPS)?.toLowerCase() ?? "direct";
}

// Only the live site counts: not Vercel previews, nor a laptop pointed at the live database.
export function countsHere(env: Record<string, string | undefined>): boolean {
  if (!env.DATABASE_URL) return false;
  if (env.VERCEL_ENV) return env.VERCEL_ENV === "production";
  return ["localhost", "127.0.0.1"].includes(new URL(env.DATABASE_URL).hostname);
}

// Anyone can call the endpoint, so nothing in the body is trusted: null means don't record.
export function parseVisit(body: unknown, h: Headers, secret: string, now = new Date()): VisitInput | null {
  const b = (body ?? {}) as Record<string, unknown>;
  // iPads call themselves a Mac; no Mac has a touch screen
  const agent = h.get("user-agent") ?? "";
  const ua = b.touch === true ? agent.replace("Macintosh", "iPad") : agent;
  const path = text(b.path, 200);
  if (!ua || BOT.test(ua) || !path?.startsWith("/")) return null;

  const q = new URLSearchParams(typeof b.search === "string" ? b.search.slice(0, 1000) : "");
  const place = (name: string) => {
    try {
      return text(decodeURIComponent(h.get(name) ?? "")); // Vercel sends city names URL-encoded
    } catch {
      return null;
    }
  };
  const country = place("x-vercel-ip-country");
  const day = now.toLocaleDateString("en-CA", { timeZone: TZ });
  const ip = h.get("x-forwarded-for")?.split(",")[0].trim() ?? "";
  const entry = b.entry === true;
  return {
    // same person, same day -> same value; it can't be turned back into an address or linked across days
    visitor: createHmac("sha256", secret).update(`${day}|${ip}|${ua}`).digest("base64url").slice(0, 22),
    path,
    source: entry ? sourceOf(ua, text(q.get("utm_source")), text(b.referrer, 500), h.get("host")) : null,
    medium: entry ? text(q.get("utm_medium")) : null,
    campaign: entry ? text(q.get("utm_campaign")) : null,
    country: country && /^[A-Z]{2}$/.test(country) ? country : null,
    region: place("x-vercel-ip-country-region"),
    city: place("x-vercel-ip-city"),
    device: deviceOf(ua, text(b.model, 60)),
    os: first(ua, SYSTEMS) ?? "Unknown",
    browser: first(ua, BROWSERS) ?? "Other",
  };
}
