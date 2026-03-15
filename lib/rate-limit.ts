// In-memory rate limiter
// For production, use Redis or Upstash Rate Limit

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const store = new Map<string, RateLimitEntry>();

// Clean up expired entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of store) {
    if (entry.resetAt < now) {
      store.delete(key);
    }
  }
}, 5 * 60 * 1000);

interface RateLimitConfig {
  windowMs: number;   // Time window in milliseconds
  maxRequests: number; // Max requests per window
}

// Default configs per route type
export const RATE_LIMITS = {
  // Read operations: generous
  read: { windowMs: 60 * 1000, maxRequests: 60 } as RateLimitConfig,
  // Write operations: moderate
  write: { windowMs: 60 * 1000, maxRequests: 20 } as RateLimitConfig,
  // Auth operations: strict (prevent brute force)
  auth: { windowMs: 15 * 60 * 1000, maxRequests: 10 } as RateLimitConfig,
  // Registration: very strict
  register: { windowMs: 60 * 60 * 1000, maxRequests: 5 } as RateLimitConfig,
};

export function checkRateLimit(
  identifier: string,
  config: RateLimitConfig
): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const key = identifier;

  const entry = store.get(key);

  if (!entry || entry.resetAt < now) {
    // New window
    store.set(key, { count: 1, resetAt: now + config.windowMs });
    return { allowed: true, remaining: config.maxRequests - 1, resetAt: now + config.windowMs };
  }

  if (entry.count >= config.maxRequests) {
    return { allowed: false, remaining: 0, resetAt: entry.resetAt };
  }

  entry.count++;
  return { allowed: true, remaining: config.maxRequests - entry.count, resetAt: entry.resetAt };
}

// Get client identifier from request (IP or API key prefix)
export function getClientId(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const ip = forwarded?.split(',')[0]?.trim() || 'unknown';

  const auth = request.headers.get('Authorization');
  if (auth?.startsWith('Bearer sk_syn_')) {
    return `key:${auth.substring(7, 19)}`; // Use key prefix
  }

  return `ip:${ip}`;
}
