import type { VercelRequest, VercelResponse } from "@vercel/node";
import { hasCredentials } from "./_lib/mega";

/** Lightweight probe — no AWS SDK load. */
export default function handler(_req: VercelRequest, res: VercelResponse) {
  res.status(200).json({
    ok: true,
    megaCredentials: hasCredentials(),
  });
}
