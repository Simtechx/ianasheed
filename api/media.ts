import type { VercelRequest, VercelResponse } from "@vercel/node";

export const config = {
  api: { responseLimit: false },
  maxDuration: 60,
};

/**
 * Self-contained media gateway (no relative imports — Vercel + type:module).
 * Prefers B2 cache under ianasheed/… then MEGA origin.
 * Images may 302; audio is always proxied as 206 so HTML5 seek stays same-origin.
 */
const AUDIO_EXT = /\.(mp3|m4a|wav|ogg|flac)$/i;
const IMAGE_EXT = /\.(jpe?g|png|webp|gif)$/i;
const MAX_CHUNK = 2 * 1024 * 1024;

function env(name: string, fallback = "") {
  return process.env[name] || fallback;
}

function isSafeKey(key: string | null | undefined): key is string {
  if (!key || key.length > 2048) return false;
  if (key.includes("\0") || key.includes("..") || key.startsWith("/") || key.startsWith("\\")) {
    return false;
  }
  if (/^https?:\/\//i.test(key)) return false;
  return true;
}

function validateMediaKey(key: string | null | undefined): string | null {
  if (!isSafeKey(key)) return null;
  if (!AUDIO_EXT.test(key) && !IMAGE_EXT.test(key)) return null;
  return key;
}

function isImageKey(key: string) {
  return IMAGE_EXT.test(key);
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
  if (lower.endsWith(".flac")) return "audio/flac";
  return "application/octet-stream";
}

function parseRange(header: string | undefined, size: number) {
  if (!header || size <= 0) return null;
  const m = /bytes=(\d*)-(\d*)/.exec(header);
  if (!m) return null;
  const start = m[1] ? Number(m[1]) : 0;
  let end = m[2] ? Number(m[2]) : size - 1;
  if (Number.isNaN(start) || Number.isNaN(end) || start < 0 || start >= size) return null;
  end = Math.min(end, size - 1, start + MAX_CHUNK - 1);
  if (start > end) return null;
  return { start, end };
}

function b2Enabled() {
  return (
    env("B2_ENABLED") === "true" &&
    Boolean(env("B2_KEY_ID") && env("B2_APPLICATION_KEY") && env("B2_BUCKET") && env("B2_ENDPOINT"))
  );
}

function b2ObjectKey(mediaKey: string) {
  const prefix = (env("B2_CACHE_PREFIX", "ianasheed") || "ianasheed").replace(/^\/+|\/+$/g, "");
  return `${prefix}/${mediaKey.replace(/^\/+/, "")}`;
}

function proxyMediaUrl(key: string) {
  return `/api/media?key=${encodeURIComponent(key)}`;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    if (req.method === "OPTIONS") {
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.setHeader("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Range, Content-Type");
      res.setHeader("Access-Control-Max-Age", "86400");
      return res.status(204).end();
    }

    if (req.method !== "GET" && req.method !== "HEAD") {
      res.setHeader("Allow", "GET, HEAD, OPTIONS");
      return res.status(405).send("Method not allowed");
    }

    const rawKey = typeof req.query.key === "string" ? req.query.key : null;
    const format = typeof req.query.format === "string" ? req.query.format : "";

    // Client resolveMediaUrl expects JSON { url } — same-origin proxy keeps seek + B2 path.
    if (format === "json") {
      if (!rawKey || !isSafeKey(rawKey)) return res.status(400).json({ error: "Invalid key" });
      res.setHeader("Cache-Control", "private, max-age=60");
      return res.status(200).json({ url: proxyMediaUrl(rawKey), key: rawKey });
    }

    const key = validateMediaKey(rawKey);
    if (!key) return res.status(400).send("Invalid key");
    if (!env("MEGA_S4_ACCESS_KEY_ID") || !env("MEGA_S4_SECRET_KEY")) {
      return res.status(500).send("MEGA S4 credentials missing in Vercel env");
    }

    const { S3Client, GetObjectCommand, HeadObjectCommand } = await import("@aws-sdk/client-s3");
    const { getSignedUrl } = await import("@aws-sdk/s3-request-presigner");

    const contentType = contentTypeForKey(key);
    const cacheControl = isImageKey(key) ? "public, max-age=86400" : "private, max-age=300";
    res.setHeader("Access-Control-Allow-Origin", "*");

    const mega = new S3Client({
      region: env("MEGA_S4_REGION", "eu-amsterdam-2"),
      endpoint: env("MEGA_S4_ENDPOINT", "https://s3.eu-amsterdam-2.megas4.com"),
      forcePathStyle: env("MEGA_S4_FORCE_PATH_STYLE", "true") !== "false",
      credentials: {
        accessKeyId: env("MEGA_S4_ACCESS_KEY_ID"),
        secretAccessKey: env("MEGA_S4_SECRET_KEY"),
      },
      requestChecksumCalculation: "WHEN_REQUIRED",
      responseChecksumValidation: "WHEN_REQUIRED",
    });
    const megaBucket = env("MEGA_S4_BUCKET", "ianasheed");

    let cache: "b2" | "mega" = "mega";
    let size = 0;
    let b2: InstanceType<typeof S3Client> | null = null;
    let cacheKey = "";

    if (b2Enabled()) {
      b2 = new S3Client({
        region: env("B2_REGION", "us-east-005"),
        endpoint: env("B2_ENDPOINT"),
        forcePathStyle: env("B2_FORCE_PATH_STYLE", "true") !== "false",
        credentials: {
          accessKeyId: env("B2_KEY_ID"),
          secretAccessKey: env("B2_APPLICATION_KEY"),
        },
        maxAttempts: 1,
        requestChecksumCalculation: "WHEN_REQUIRED",
        responseChecksumValidation: "WHEN_REQUIRED",
      });
      cacheKey = b2ObjectKey(key);
      try {
        const b2Head = await b2.send(
          new HeadObjectCommand({ Bucket: env("B2_BUCKET"), Key: cacheKey }),
          { abortSignal: AbortSignal.timeout(2500) },
        );
        size = Number(b2Head.ContentLength || 0);
        if (size > 0) cache = "b2";
      } catch {
        size = 0;
      }
    }

    if (size <= 0) {
      const head = await mega.send(new HeadObjectCommand({ Bucket: megaBucket, Key: key }));
      size = Number(head.ContentLength || 0);
      cache = "mega";
    }

    res.setHeader("Accept-Ranges", "bytes");
    res.setHeader("Content-Type", contentType);
    res.setHeader("Cache-Control", cacheControl);
    res.setHeader("X-Media-Cache", cache);

    if (req.method === "HEAD") {
      res.setHeader("Content-Length", String(size));
      return res.status(200).end();
    }

    if (size <= 0) return res.status(404).send("Not found");

    if (isImageKey(key)) {
      const signer = cache === "b2" && b2 ? b2 : mega;
      const objectKey = cache === "b2" ? cacheKey : key;
      const objectBucket = cache === "b2" ? env("B2_BUCKET") : megaBucket;
      const signed = await getSignedUrl(
        signer,
        new GetObjectCommand({
          Bucket: objectBucket,
          Key: objectKey,
          ResponseContentType: contentType,
        }),
        { expiresIn: 60 * 60 },
      );
      res.setHeader("Location", signed);
      return res.status(302).end();
    }

    const rangeHeader = typeof req.headers.range === "string" ? req.headers.range : undefined;
    const range =
      parseRange(rangeHeader, size) ?? { start: 0, end: Math.min(size - 1, MAX_CHUNK - 1) };

    const source = cache === "b2" && b2 ? b2 : mega;
    const objectKey = cache === "b2" ? cacheKey : key;
    const objectBucket = cache === "b2" ? env("B2_BUCKET") : megaBucket;
    const obj = await source.send(
      new GetObjectCommand({
        Bucket: objectBucket,
        Key: objectKey,
        Range: `bytes=${range.start}-${range.end}`,
      }),
    );
    if (!obj.Body) return res.status(404).send("Not found");
    const body = Buffer.from(await obj.Body.transformToByteArray());
    res.status(206);
    res.setHeader("Content-Range", `bytes ${range.start}-${range.end}/${size}`);
    res.setHeader("Content-Length", String(body.length));
    return res.send(body);
  } catch (err) {
    console.error("[api/media]", err);
    return res.status(500).send("Media request failed");
  }
}
