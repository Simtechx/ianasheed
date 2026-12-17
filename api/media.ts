import type { VercelRequest, VercelResponse } from "@vercel/node";
import {
  bucketName,
  contentTypeForKey,
  createS3,
  getObjectBytes,
  hasCredentials,
  headSize,
  isImageKey,
  isValidMediaKey,
  parseRange,
  proxyMediaUrl,
} from "./_lib/mega";

export const config = {
  api: { responseLimit: false },
  maxDuration: 60,
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    return res.status(405).send("Method not allowed");
  }

  try {
    const rawKey = typeof req.query.key === "string" ? req.query.key : null;
    if (!rawKey || !isValidMediaKey(rawKey)) return res.status(400).send("Invalid key");
    if (!hasCredentials()) {
      return res.status(500).send("MEGA S4 credentials missing in Vercel env");
    }

    const format = typeof req.query.format === "string" ? req.query.format : "";
    // Client resolveMediaUrl expects JSON { url } — same-origin proxy (bucket is private)
    if (format === "json") {
      res.setHeader("Cache-Control", "private, max-age=60");
      return res.status(200).json({ url: proxyMediaUrl(rawKey), key: rawKey });
    }

    const client = await createS3();
    const bucket = bucketName();
    const size = await headSize(client, bucket, rawKey);
    const contentType = contentTypeForKey(rawKey);

    res.setHeader("Accept-Ranges", "bytes");
    res.setHeader("Content-Type", contentType);
    res.setHeader("Cache-Control", isImageKey(rawKey) ? "public, max-age=86400" : "private, max-age=300");
    res.setHeader("Access-Control-Allow-Origin", "*");

    if (req.method === "HEAD") {
      res.setHeader("Content-Length", String(size));
      return res.status(200).end();
    }

    if (size <= 0) return res.status(404).send("Not found");

    if (isImageKey(rawKey) || size <= 2 * 1024 * 1024) {
      const body = await getObjectBytes(client, bucket, rawKey);
      res.setHeader("Content-Length", String(body.length));
      return res.status(200).send(body);
    }

    const rangeHeader = typeof req.headers.range === "string" ? req.headers.range : undefined;
    const range =
      parseRange(rangeHeader, size) ||
      { start: 0, end: Math.min(size - 1, 2 * 1024 * 1024 - 1) };

    const body = await getObjectBytes(client, bucket, rawKey, range);
    res.status(206);
    res.setHeader("Content-Range", `bytes ${range.start}-${range.end}/${size}`);
    res.setHeader("Content-Length", String(body.length));
    return res.send(body);
  } catch (err) {
    console.error("[api/media]", err);
    return res.status(500).send("Media request failed");
  }
}
