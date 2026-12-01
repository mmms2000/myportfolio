import assert from "node:assert/strict";
import { test } from "node:test";
import { parseProject } from "./projects.ts";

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
