/**
 * Simple in-memory sliding-window rate limit per IP (PRD 6.5: ~20 requests / 10 minutes).
 * Serverless instances don't share memory, so this is best-effort per instance.
 */
const WINDOW_MS = 10 * 60 * 1000
const MAX_REQUESTS = 20
const hits = new Map<string, number[]>()

export function clientIp(request: Request): string {
  const fwd = request.headers.get('x-forwarded-for')
  if (fwd) return fwd.split(',')[0].trim()
  return request.headers.get('x-real-ip') ?? 'unknown'
}

export function rateLimited(key: string, now = Date.now(), max = MAX_REQUESTS, windowMs = WINDOW_MS): boolean {
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs)
  if (list.length >= max) {
    hits.set(key, list)
    return true
  }
  list.push(now)
  hits.set(key, list)
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k)
  }
  return false
}

export function resetRateLimits() {
  hits.clear()
}
