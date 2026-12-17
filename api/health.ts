import type { VercelRequest, VercelResponse } from "@vercel/node";

/** Lightweight probe — confirms serverless Node functions boot. */
export default function handler(_req: VercelRequest, res: VercelResponse) {
  res.setHeader("Cache-Control", "no-store");
  return res.status(200).json({
    ok: true,
    hasMegaKey: Boolean(process.env.MEGA_S4_ACCESS_KEY_ID),
    hasMegaSecret: Boolean(process.env.MEGA_S4_SECRET_KEY),
    bucket: process.env.MEGA_S4_BUCKET || null,
    endpoint: process.env.MEGA_S4_ENDPOINT || null,
  });
}
