import type { VercelRequest, VercelResponse } from "@vercel/node";

/** Lightweight probe — confirms serverless Node functions boot + secret presence. */
export default function handler(_req: VercelRequest, res: VercelResponse) {
  const b2Enabled =
    process.env.B2_ENABLED === "true" &&
    Boolean(
      process.env.B2_KEY_ID &&
        process.env.B2_APPLICATION_KEY &&
        process.env.B2_BUCKET &&
        process.env.B2_ENDPOINT,
    );

  res.setHeader("Cache-Control", "no-store");
  return res.status(200).json({
    ok: true,
    hasMegaKey: Boolean(process.env.MEGA_S4_ACCESS_KEY_ID),
    hasMegaSecret: Boolean(process.env.MEGA_S4_SECRET_KEY),
    bucket: process.env.MEGA_S4_BUCKET || null,
    endpoint: process.env.MEGA_S4_ENDPOINT || null,
    b2Enabled,
    b2Bucket: process.env.B2_BUCKET || null,
    b2Prefix: process.env.B2_CACHE_PREFIX || "ianasheed",
  });
}
