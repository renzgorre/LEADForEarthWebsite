// Small fixed-window limiter held in memory. Each server instance counts
// separately, so this slows a burst rather than enforcing an exact quota.
const MAX_KEYS = 5000;

export function createRateLimiter(limit: number, windowMs: number) {
  const hits = new Map<string, { count: number; resetAt: number }>();

  return function allow(key: string, now = Date.now()): boolean {
    const entry = hits.get(key);
    if (entry && entry.resetAt > now) {
      entry.count += 1;
      return entry.count <= limit;
    }
    if (hits.size >= MAX_KEYS) {
      for (const [k, v] of hits) if (v.resetAt <= now) hits.delete(k);
      if (hits.size >= MAX_KEYS) hits.clear();
    }
    hits.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  };
}
