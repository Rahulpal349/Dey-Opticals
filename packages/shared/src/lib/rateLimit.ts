interface RateLimitContext {
  tokenCount: number;
  lastReset: number;
}

const rateLimitMap = new Map<string, RateLimitContext>();
const MAX_ENTRIES = 2000;

export function rateLimit(
  identifier: string,
  limit: number,
  windowMs: number
): boolean {
  const now = Date.now();

  if (rateLimitMap.size > MAX_ENTRIES) {
    for (const [key, ctx] of Array.from(rateLimitMap.entries())) {
      if (now - ctx.lastReset > windowMs) {
        rateLimitMap.delete(key);
      }
    }
  }

  const context = rateLimitMap.get(identifier);

  if (!context) {
    rateLimitMap.set(identifier, { tokenCount: 1, lastReset: now });
    return true;
  }

  if (now - context.lastReset > windowMs) {
    context.tokenCount = 1;
    context.lastReset = now;
    return true;
  }

  if (context.tokenCount >= limit) {
    return false;
  }

  context.tokenCount += 1;
  return true;
}
