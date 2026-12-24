import assert from "node:assert/strict";
import { test } from "node:test";
import { CASES, KINDS, caseOf, isLive, slugOf } from "./cases.ts";
import { SEED, parseProject } from "./projects.ts";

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
