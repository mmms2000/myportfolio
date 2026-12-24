import assert from "node:assert/strict";
import { test } from "node:test";
import { CASES, KINDS, caseOf, isLive, slugOf } from "./cases.ts";
import { SEED, parseProject } from "./projects.ts";
import { duration, summarise } from "./stats.ts";
import { countsHere, deviceOf, ipKey, parseTime, parseVisit } from "./visits.ts";

process.env.ADMIN_PASSWORD = "correct horse battery staple";
const { checkPassword, makeToken, verifyToken } = await import("./auth.ts");

test("parseProject accepts a normal project and normalises it", () => {
  const r = parseProject({ title: "  X ", tags: "Next.js, , Postgres", demoUrl: "https://x.dev", image: "/projects/x.jpg", private: true });
  assert.deepEqual(r, {
    ok: true,
    value: { title: "X", description: "", image: "/projects/x.jpg", tags: ["Next.js", "Postgres"], demoUrl: "https://x.dev", githubUrl: null, private: true },
  });
});

test("parseProject rejects what must never reach the page", () => {
  for (const body of [
    null,
    { title: "" },
    { title: "x", demoUrl: "javascript:alert(1)" },
    { title: "x", githubUrl: "not a url" },
    { title: "x", image: "//evil.com/a.png" },
    { title: "x", image: "data:image/png;base64,AAAA" },
    { title: "x", tags: [1, 2] },
  ]) {
    assert.equal(parseProject(body).ok, false, JSON.stringify(body));
  }
});

test("session tokens", () => {
  assert.ok(checkPassword("correct horse battery staple"));
  assert.ok(!checkPassword("wrong"));
  assert.ok(!checkPassword(undefined));

  const now = Date.now();
  const token = makeToken(now);
  assert.ok(verifyToken(token, now));
  assert.ok(!verifyToken(token, now + 8 * 24 * 3600 * 1000), "expired");
  assert.ok(!verifyToken(token.replace(/.$/, (c) => (c === "A" ? "B" : "A")), now), "tampered signature");
  const [exp, sig] = token.split(".");
  assert.ok(!verifyToken(`${Number(exp) + 1}.${sig}`, now), "tampered expiry");
  assert.ok(!verifyToken(undefined, now));
});

test("every seeded project has its own detail page", () => {
  assert.ok(SEED.every((p) => caseOf(p)), "a seeded project has no case");
  assert.equal(new Set(Object.values(CASES).map((c) => c.slug)).size, Object.keys(CASES).length, "duplicate slug");
  for (const c of Object.values(CASES)) {
    assert.ok(KINDS.includes(c.kind));
    assert.deepEqual(c.log.map(([d]) => d), c.log.map(([d]) => d).sort(), `${c.slug}: log out of order`);
    assert.equal(c.log[0][0], c.start, `${c.slug}: log must begin at the first commit`);
  }
  assert.equal(slugOf({ id: 40, image: null }), "40");
  assert.equal(isLive({ demoUrl: "https://github.com/a/b" }), false);
});

test("visits: source, device and place", () => {
  const IG = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/21F90 Instagram 335.0 (iPhone15,3; iOS 17_5; ko_KR)";
  const MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36";
  const visit = (ua: string, body: object, ip = "203.0.113.7", now?: Date) =>
    parseVisit({ path: "/", entry: true, ...body }, new Headers({ "user-agent": ua, host: "me.dev", "x-forwarded-for": ip, "x-vercel-ip-country": "KR", "x-vercel-ip-city": "S%C3%A3o%20Paulo" }), "k", now);

  const ig = visit(IG, { search: "?utm_medium=story" })!;
  assert.deepEqual([ig.source, ig.medium, ig.device, ig.os, ig.browser, ig.country, ig.city], ["instagram", "story", "iPhone 14 Pro Max", "iOS", "Instagram", "KR", "São Paulo"]);
  assert.ok(!JSON.stringify(ig).includes("203.0.113.7"), "the address must not be stored");

  assert.equal(visit(MAC, { referrer: "https://l.instagram.com/?u=x" })!.source, "instagram");
  assert.equal(visit(MAC, { referrer: "https://www.example.org/a?b" })!.source, "example.org");
  assert.equal(visit(MAC, { search: "?utm_source=IG" })!.source, "instagram");
  assert.equal(visit(MAC, {})!.source, "direct");
  assert.equal(visit(MAC, { referrer: "https://me.dev/work" })!.source, null);
  assert.equal(visit(MAC, { entry: false })!.source, null);

  const a = new Date("2026-01-01T03:00:00Z"), b = new Date("2026-01-02T03:00:00Z");
  assert.equal(visit(MAC, {}, "1.1.1.1", a)!.visitor, visit(MAC, { path: "/work" }, "1.1.1.1", a)!.visitor);
  assert.notEqual(visit(MAC, {}, "1.1.1.1", a)!.visitor, visit(MAC, {}, "1.1.1.1", b)!.visitor);

  assert.equal(visit("Googlebot/2.1", {}), null);
  assert.equal(visit(MAC, { path: "https://evil.com" }), null);
  assert.equal(parseVisit(null, new Headers({ "user-agent": MAC }), "k"), null);

  const android = (m: string) => `Mozilla/5.0 (Linux; Android 14; ${m}) AppleWebKit/537.36 Chrome/140.0.0.0 Mobile Safari/537.36`;
  assert.equal(deviceOf(android("SM-S911N Build/UP1A.231005.007; wv"), null), "SM-S911N");
  assert.equal(deviceOf(android("K"), "SM-S928N"), "SM-S928N");
  assert.equal(deviceOf(android("K"), null), "Android");

  // things that used to be, or could be, recorded wrongly
  const ipad = visit(MAC, { touch: true })!;
  assert.deepEqual([ipad.device, ipad.os], ["iPad", "iOS"]);
  assert.equal(deviceOf("Mozilla/5.0 (Android 14; Mobile; rv:140.0) Gecko/140.0 Firefox/140.0", null), "Android");
  assert.equal(deviceOf(android("K; wv") + " Instagram 335.0 Android (34/14; 480dpi; 1080x2340; samsung; SM-S911N; dm1q; qcom; ko_KR)", null), "SM-S911N");
  assert.equal(deviceOf(android("ko-kr; SM-G973N Build/PPR1"), null), "SM-G973N");
  assert.equal(visit(IG, { referrer: "https://example.org/post" })!.source, "example.org");
  assert.equal(visit(MAC, { referrer: "https://www.google.co.kr/" })!.source, "google");
  assert.equal(visit(MAC, { referrer: "https://mail.google.com/" })!.source, "mail.google.com");
  assert.ok(visit(android("CUBOT NOTE 30"), {}), "a phone brand, not a bot");
  for (const bot of ["facebookexternalhit/1.1; kakaotalk-scrap/1.0", "meta-externalagent/1.1", "vercel-screenshot/1.0", "Mozilla/5.0 HeadlessChrome/140", "Mozilla/5.0 (compatible; Google-InspectionTool/1.0)"]) assert.equal(visit(bot, {}), null, bot);

  const live = "postgres://u:p@ep-x-pooler.neon.tech/db", local = "postgres://u@localhost/db";
  assert.deepEqual(
    [{ DATABASE_URL: live, VERCEL_ENV: "production" }, { DATABASE_URL: live, VERCEL_ENV: "preview" }, { DATABASE_URL: live }, { DATABASE_URL: local }, {}].map(countsHere),
    [true, false, false, true, false],
  );
});

test("visits: time spent", () => {
  const view = "3f2b8c1e-0d4a-4b7e-9a61-5c2d8e7f9012";
  assert.deepEqual(parseTime({ view, seconds: 75 }), { view, seconds: 75 });
  assert.equal(parseTime({ view, seconds: 1e9 })!.seconds, 86400);
  for (const bad of [null, {}, { view: "1", seconds: 5 }, { view, seconds: -1 }, { view, seconds: 1.5 }, { view, seconds: "5" }]) assert.equal(parseTime(bad), null);
  assert.deepEqual([null, 0, 59, 75, 3720].map(duration), ["–", "0s", "59s", "1m 15s", "1h 2m"]);
});

test("visits: who comes back", () => {
  const id = "3f2b8c1e-0d4a-4b7e-9a61-5c2d8e7f9012";
  const person = (h: Record<string, string>, entry = true) =>
    parseVisit({ path: "/", entry }, new Headers({ "user-agent": "Mozilla/5.0 (Windows NT 10.0) Chrome/140", ...h }), "k")!.person;
  assert.equal(person({ cookie: `a=1; visitor=${id}` }), id);
  assert.equal(person({ cookie: `visitor=${id}` }, false), id);
  assert.match(person({})!, /^[0-9a-f-]{36}$/);
  assert.notEqual(person({}), person({}));
  assert.notEqual(person({ cookie: "visitor='; drop table visits" }), "'; drop table visits");
  assert.equal(person({}, false), null); // cookies blocked: not a new person on every page
  for (const h of [{ "x-vercel-ip-country": "DE" }, { "sec-gpc": "1" }] as Record<string, string>[]) assert.equal(person({ cookie: `visitor=${id}`, ...h }), null);
  const key = (ip: string) => ipKey(new Headers({ "x-forwarded-for": ip }), "k");
  assert.equal(key("1.2.3.4"), key("1.2.3.4"));
  assert.notEqual(key("1.2.3.4"), key("1.2.3.5"));
});

test("visits: counts per day and period", () => {
  const stay = (source: string | null, ...pages: [string, string][]) =>
    ({ source, device: "Mac", country: "Unknown", city: "Unknown", browser: "Chrome", pages: pages.map(([day, path]) => ({ day, path })) });
  const people = [
    { id: "a", visits: 2, stays: [stay(null, ["2026-01-03", "/"]), stay("instagram", ["2026-01-01", "/"], ["2026-01-02", "/work"])] }, // over midnight
    { id: "b", visits: 1, stays: [stay("instagram", ["2026-01-02", "/"], ["2026-01-02", "/"])] },
    { id: "c", visits: 1, stays: [stay("google", ["2025-12-01", "/"])] }, // outside
  ];
  const all = summarise(people, ["2026-01-01", "2026-01-02", "2026-01-03"]);
  assert.deepEqual([all.seen.size, all.back, all.views], [2, 1, 5]);
  assert.deepEqual(all.daily.map((d) => [d.visitors, d.views]), [[1, 1], [2, 3], [1, 1]]);
  assert.deepEqual(all.top.source, [{ name: "instagram", n: 2 }]);
  assert.deepEqual(summarise(people, ["2026-01-02"]).top.path, [{ name: "/", n: 1 }, { name: "/work", n: 1 }]);
});
