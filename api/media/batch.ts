import type { VercelRequest, VercelResponse } from "@vercel/node";
import { hasCredentials, isValidMediaKey, proxyMediaUrl } from "../_lib/mega";

export const config = { maxDuration: 15 };

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).send("Method not allowed");
  }

  if (!hasCredentials()) {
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
