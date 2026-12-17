/** Reject path traversal and malformed keys before presigning. */
export function isValidMediaKey(key: string): boolean {
  if (!key || key.length > 2048) return false;
  if (key.startsWith("/") || key.includes("..") || key.includes("\\") || key.includes("\0")) return false;
  if (/^https?:\/\//i.test(key)) return false;
  return true;
}

/**
 * Sync fallback URL (redirect hop). Prefer `resolveMediaUrl` / cached signed URLs
 * so the browser talks to MEGA directly after one resolve.
 */
export function mediaUrl(key: string | null | undefined): string | undefined {
  if (!key || !isValidMediaKey(key)) return undefined;
  return `/api/media?key=${encodeURIComponent(key)}`;
}

type CacheEntry = { url: string; expiresAt: number };

const SIGNED_TTL_MS = 50 * 60 * 1000; // signed URLs last 1h server-side; refresh early
const urlCache = new Map<string, CacheEntry>();
const inflight = new Map<string, Promise<string | undefined>>();

function cacheGet(key: string): string | undefined {
  const hit = urlCache.get(key);
  if (!hit) return undefined;
  if (Date.now() >= hit.expiresAt) {
    urlCache.delete(key);
    return undefined;
  }
  return hit.url;
}

function cacheSet(key: string, url: string) {
  urlCache.set(key, { url, expiresAt: Date.now() + SIGNED_TTL_MS });
}

/** Immediate cache hit only (no network). */
export function getCachedMediaUrl(key: string | null | undefined): string | undefined {
  if (!key || !isValidMediaKey(key)) return undefined;
  return cacheGet(key);
}

/**
 * Resolve a key to a direct MEGA signed URL (cached). Falls back to `/api/media` redirect.
 */
export async function resolveMediaUrl(key: string | null | undefined): Promise<string | undefined> {
  if (!key || !isValidMediaKey(key)) return undefined;

  const cached = cacheGet(key);
  if (cached) return cached;

  const existing = inflight.get(key);
  if (existing) return existing;

  const task = (async () => {
    try {
      const res = await fetch(`/api/media?key=${encodeURIComponent(key)}&format=json`, {
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        const data = (await res.json()) as { url?: string };
        if (data.url) {
          cacheSet(key, data.url);
          return data.url;
        }
      }
    } catch {
      // fall through to redirect URL
    }
    return mediaUrl(key);
  })().finally(() => {
    inflight.delete(key);
  });

  inflight.set(key, task);
  return task;
}

/** Batch-resolve unique keys (one network round-trip when the API supports it). */
export async function prefetchMediaKeys(keys: Array<string | null | undefined>): Promise<void> {
  const unique = [...new Set(keys.filter((k): k is string => Boolean(k && isValidMediaKey(k))))].filter(
    (k) => !cacheGet(k) && !inflight.has(k),
  );
  if (!unique.length) return;

  try {
    const res = await fetch("/api/media/batch", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ keys: unique.slice(0, 80) }),
    });
    if (res.ok) {
      const data = (await res.json()) as { urls?: Record<string, string> };
      if (data.urls) {
        for (const [key, url] of Object.entries(data.urls)) {
          if (url) cacheSet(key, url);
        }
        return;
      }
    }
  } catch {
    // fall through to parallel single resolves
  }

  await Promise.all(unique.slice(0, 24).map((key) => resolveMediaUrl(key)));
}

/** Warm the browser HTTP cache for a direct image URL. */
export function warmImageUrl(url: string | undefined) {
  if (!url || typeof window === "undefined") return;
  const img = new Image();
  img.decoding = "async";
  img.src = url;
}
