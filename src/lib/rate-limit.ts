/**
 * Lightweight in-memory rate limiter for sensitive endpoints (admin login,
 * ad-click recording, IndexNow submission).
 *
 * Serverless instances each keep their own bucket, which is acceptable for
 * low-volume private endpoints: the goal is to slow brute-force attempts and
 * accidental loops, not to provide distributed abuse protection. Buckets
 * expire automatically and the map is pruned opportunistically.
 */

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();
let lastPrune = 0;

function prune(now: number) {
  if (now - lastPrune < 60_000) return;
  lastPrune = now;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

export function clientIp(req: { headers: { get(name: string): string | null } }): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return req.headers.get("x-real-ip") || "unknown";
}

/**
 * Returns true when the request is allowed (under the limit), false when it
 * should be rejected with 429.
 */
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  prune(now);
  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (existing.count >= limit) return false;
  existing.count += 1;
  return true;
}
