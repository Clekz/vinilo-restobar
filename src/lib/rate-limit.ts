interface RateLimitEntry {
  timestamps: number[];
}

interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
}

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

const globalStore = globalThis as unknown as {
  __viniloRateLimitStore?: Map<string, RateLimitEntry>;
};

const store =
  globalStore.__viniloRateLimitStore ??
  (globalStore.__viniloRateLimitStore = new Map<string, RateLimitEntry>());

export const RATE_LIMIT_RULES = {
  reservations: { windowMs: 10 * 60 * 1000, maxRequests: 8 },
  login: { windowMs: 15 * 60 * 1000, maxRequests: 10 },
} as const satisfies Record<string, RateLimitConfig>;

export function checkRateLimit(
  bucket: keyof typeof RATE_LIMIT_RULES,
  identifier: string
): RateLimitResult {
  const rule = RATE_LIMIT_RULES[bucket];
  const now = Date.now();
  const windowStart = now - rule.windowMs;
  const key = `${bucket}:${identifier}`;

  // Periodic cleanup to keep memory bounded
  if (store.size > 5000) {
    for (const [k, entry] of store.entries()) {
      const active = entry.timestamps.filter((t) => t > now - 15 * 60 * 1000);
      if (active.length === 0) {
        store.delete(k);
      } else {
        entry.timestamps = active;
      }
    }
  }

  const current = store.get(key) ?? { timestamps: [] };
  const recent = current.timestamps.filter((t) => t > windowStart);

  if (recent.length >= rule.maxRequests) {
    const oldest = recent[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + rule.windowMs - now) / 1000)
    );
    current.timestamps = recent;
    store.set(key, current);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  recent.push(now);
  current.timestamps = recent;
  store.set(key, current);

  return {
    allowed: true,
    remaining: Math.max(0, rule.maxRequests - recent.length),
    retryAfterSeconds: 0,
  };
}

export function extractClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "127.0.0.1";
}
