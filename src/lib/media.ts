/**
 * Resolve a MEGA S4 object key to a browser-playable URL.
 * Uses Vite `/api/media` middleware → short-lived MEGA S4 presigned redirect
 * (bucket objects are private; secrets stay server-side in .env).
 */
export function mediaUrl(key: string | null | undefined): string | undefined {
  if (!key) return undefined;
  return `/api/media?key=${encodeURIComponent(key)}`;
}
