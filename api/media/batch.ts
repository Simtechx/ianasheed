import type { VercelRequest, VercelResponse } from "@vercel/node";

export const config = { maxDuration: 15 };

/**
 * Self-contained — no relative imports (Vercel + "type":"module" breaks ./_lib).
 */
function isValidMediaKey(key: string): boolean {
  if (!key || key.length > 2048) return false;
  if (key.startsWith("/") || key.includes("..") || key.includes("\\") || key.includes("\0")) return false;
  if (/^https?:\/\//i.test(key)) return false;
  return true;
}

function proxyMediaUrl(key: string) {
  return `/api/media?key=${encodeURIComponent(key)}`;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).send("Method not allowed");
  }

  if (!process.env.MEGA_S4_ACCESS_KEY_ID || !process.env.MEGA_S4_SECRET_KEY) {
    return res.status(500).json({ error: "MEGA S4 credentials missing in Vercel env" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    const keys = Array.isArray(body?.keys)
      ? body.keys.filter((k: unknown): k is string => typeof k === "string")
      : [];
    const limited = [...new Set(keys.filter(isValidMediaKey))].slice(0, 80);
    const urls: Record<string, string> = {};
    for (const key of limited) {
      urls[key] = proxyMediaUrl(key);
    }
    res.setHeader("Cache-Control", "private, max-age=60");
    return res.status(200).json({ urls });
  } catch (err) {
    console.error("[api/media/batch]", err);
    return res.status(400).json({ error: "Invalid JSON body" });
  }
}
