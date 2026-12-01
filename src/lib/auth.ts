import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "admin_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // seconds

// ponytail: one env var does both jobs - the password is also the signing key, so
// changing ADMIN_PASSWORD logs out every session. Add SESSION_SECRET if that ever matters.
const key = () => process.env.ADMIN_PASSWORD ?? "";

const sha = (s: string) => createHash("sha256").update(s).digest();
const sign = (exp: number) => createHmac("sha256", key()).update(`admin.${exp}`).digest("base64url");

export function checkPassword(input: unknown): boolean {
  // hashing first gives equal-length buffers, so the compare stays constant-time
  return !!key() && typeof input === "string" && timingSafeEqual(sha(input), sha(key()));
}

export function makeToken(now = Date.now()): string {
  const exp = now + SESSION_MAX_AGE * 1000;
  return `${exp}.${sign(exp)}`;
}

export function verifyToken(token: string | undefined, now = Date.now()): boolean {
  if (!key() || !token) return false;
  const [expStr, sig = ""] = token.split(".");
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp <= now) return false;
  return timingSafeEqual(sha(sig), sha(sign(exp)));
}
