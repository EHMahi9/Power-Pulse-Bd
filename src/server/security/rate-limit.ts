const MAX_BUCKETS = 5000;

interface Bucket {
  timestamps: number[];
  lastSeen: number;
}

const memoryBuckets = new Map<string, Bucket>();

export interface RateLimitInput {
  key: string;
  limit: number;
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

function evictStale(now: number, maxAgeMs: number): void {
  for (const [k, bucket] of memoryBuckets) {
    if (now - bucket.lastSeen > maxAgeMs) {
      memoryBuckets.delete(k);
    }
  }
  while (memoryBuckets.size >= MAX_BUCKETS) {
    const oldestKey = memoryBuckets.keys().next().value;
    if (oldestKey === undefined) break;
    memoryBuckets.delete(oldestKey);
  }
}

async function checkUpstash({ key, limit, windowMs }: RateLimitInput): Promise<RateLimitResult | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  const windowSec = Math.max(1, Math.ceil(windowMs / 1000));
  const redisKey = `pp:rl:${key}:${Math.floor(Date.now() / windowMs)}`;

  try {
    const res = await fetch(`${url}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify([
        ["INCR", redisKey],
        ["EXPIRE", redisKey, windowSec, "NX"]
      ]),
      cache: "no-store"
    });
    if (!res.ok) return null;
    const data = (await res.json()) as Array<{ result?: number }>;
    const count = Number(data[0]?.result ?? 1);
    const allowed = count <= limit;
    return {
      allowed,
      remaining: Math.max(0, limit - count),
      retryAfterSeconds: allowed ? 0 : windowSec
    };
  } catch {
    return null;
  }
}

export async function checkRateLimit(input: RateLimitInput): Promise<RateLimitResult> {
  const remote = await checkUpstash(input);
  if (remote) return remote;

  const now = Date.now();
  const windowStart = now - input.windowMs;
  if (memoryBuckets.size >= MAX_BUCKETS) {
    evictStale(now, input.windowMs);
  }

  const existing = memoryBuckets.get(input.key);
  const recent = (existing?.timestamps ?? []).filter((t) => t > windowStart);

  if (recent.length >= input.limit) {
    const oldest = recent[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + input.windowMs - now) / 1000));
    memoryBuckets.set(input.key, { timestamps: recent, lastSeen: now });
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  recent.push(now);
  memoryBuckets.delete(input.key);
  memoryBuckets.set(input.key, { timestamps: recent, lastSeen: now });

  return {
    allowed: true,
    remaining: Math.max(0, input.limit - recent.length),
    retryAfterSeconds: 0
  };
}
