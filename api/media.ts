import type { VercelRequest, VercelResponse } from "@vercel/node";

export const config = {
  api: { responseLimit: false },
  maxDuration: 60,
};

/**
 * Self-contained (no relative imports) — package.json "type":"module"
 * breaks extensionless ./_lib imports on Vercel (FUNCTION_INVOCATION_FAILED).
 */
function env(name: string, fallback = "") {
  return process.env[name] || fallback;
}

function isValidMediaKey(key: string): boolean {
  if (!key || key.length > 2048) return false;
  if (key.startsWith("/") || key.includes("..") || key.includes("\\") || key.includes("\0")) return false;
  if (/^https?:\/\//i.test(key)) return false;
  return true;
}

function isImageKey(key: string) {
  return /\.(jpe?g|png|webp|gif)$/i.test(key);
}

function contentTypeForKey(key: string): string {
  const lower = key.toLowerCase();
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".gif")) return "image/gif";
  if (lower.endsWith(".mp3")) return "audio/mpeg";
  if (lower.endsWith(".m4a")) return "audio/mp4";
  if (lower.endsWith(".wav")) return "audio/wav";
  if (lower.endsWith(".ogg")) return "audio/ogg";
  return "application/octet-stream";
}

function parseRange(header: string | undefined, size: number) {
  if (!header || size <= 0) return null;
  const m = /bytes=(\d*)-(\d*)/.exec(header);
  if (!m) return null;
  const start = m[1] ? Number(m[1]) : 0;
  let end = m[2] ? Number(m[2]) : size - 1;
  if (Number.isNaN(start) || Number.isNaN(end) || start < 0 || start >= size) return null;
  const MAX_CHUNK = 2 * 1024 * 1024;
  if (!m[2]) end = Math.min(size - 1, start + MAX_CHUNK - 1);
  end = Math.min(end, size - 1);
  if (start > end) return null;
  return { start, end };
}

function proxyMediaUrl(key: string) {
  return `/api/media?key=${encodeURIComponent(key)}`;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.setHeader("Allow", "GET, HEAD");
      return res.status(405).send("Method not allowed");
    }

    const rawKey = typeof req.query.key === "string" ? req.query.key : null;
    if (!rawKey || !isValidMediaKey(rawKey)) return res.status(400).send("Invalid key");

    const accessKey = env("MEGA_S4_ACCESS_KEY_ID");
    const secretKey = env("MEGA_S4_SECRET_KEY");
    if (!accessKey || !secretKey) {
      return res.status(500).send("MEGA S4 credentials missing in Vercel env");
    }

    const format = typeof req.query.format === "string" ? req.query.format : "";
    if (format === "json") {
      res.setHeader("Cache-Control", "private, max-age=60");
      return res.status(200).json({ url: proxyMediaUrl(rawKey), key: rawKey });
    }

    const { S3Client, GetObjectCommand, HeadObjectCommand } = await import("@aws-sdk/client-s3");
    const client = new S3Client({
      region: env("MEGA_S4_REGION", "eu-amsterdam-2"),
      endpoint: env("MEGA_S4_ENDPOINT", "https://s3.eu-amsterdam-2.megas4.com"),
      forcePathStyle: env("MEGA_S4_FORCE_PATH_STYLE", "true") !== "false",
      credentials: { accessKeyId: accessKey, secretAccessKey: secretKey },
      requestChecksumCalculation: "WHEN_REQUIRED",
      responseChecksumValidation: "WHEN_REQUIRED",
    });
    const bucket = env("MEGA_S4_BUCKET", "ianasheed");

    const head = await client.send(new HeadObjectCommand({ Bucket: bucket, Key: rawKey }));
    const size = Number(head.ContentLength || 0);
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

    const rangeHeader = typeof req.headers.range === "string" ? req.headers.range : undefined;
    const fullSmall = isImageKey(rawKey) || size <= 2 * 1024 * 1024;
    const range = fullSmall
      ? null
      : parseRange(rangeHeader, size) || { start: 0, end: Math.min(size - 1, 2 * 1024 * 1024 - 1) };

    const obj = await client.send(
      new GetObjectCommand({
        Bucket: bucket,
        Key: rawKey,
        ...(range ? { Range: `bytes=${range.start}-${range.end}` } : {}),
      }),
    );
    const body = obj.Body ? Buffer.from(await obj.Body.transformToByteArray()) : Buffer.alloc(0);

    if (range) {
      res.status(206);
      res.setHeader("Content-Range", `bytes ${range.start}-${range.end}/${size}`);
    }
    res.setHeader("Content-Length", String(body.length));
    return res.status(range ? 206 : 200).send(body);
  } catch (err) {
    console.error("[api/media]", err);
    return res.status(500).send("Media request failed");
  }
}
