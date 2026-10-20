// Process-local per-user hourly cap (not a distributed quota).
export function createHourlyLimiter(limit: number) {
  const buckets = new Map<string, { count: number; reset: number }>();
  return (key: string): boolean => {
    const now = Date.now();
    const cur = buckets.get(key);
    const bucket = cur && cur.reset > now ? cur : { count: 0, reset: now + 3_600_000 };
    if (bucket.count >= limit) return false;
    bucket.count++;
    buckets.set(key, bucket);
    if (buckets.size > 5000) for (const [k, v] of buckets) if (v.reset < now) buckets.delete(k);
    return true;
  };
}
