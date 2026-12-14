/** Reject path traversal and malformed keys before presigning. */
export function isValidMediaKey(key: string): boolean {
  if (!key || key.length > 2048) return false;
  if (key.startsWith("/") || key.includes("..") || key.includes("\\") || key.includes("\0")) return false;
  if (/^https?:\/\//i.test(key)) return false;
  return true;
}

/**
 * Resolve a MEGA S4 object key to a browser-playable URL.
 * Uses Vite `/api/media` middleware → short-lived MEGA S4 presigned redirect
 * (bucket objects are private; secrets stay server-side in .env).
 */
export function mediaUrl(key: string | null | undefined): string | undefined {
  if (!key || !isValidMediaKey(key)) return undefined;
  return `/api/media?key=${encodeURIComponent(key)}`;
}
