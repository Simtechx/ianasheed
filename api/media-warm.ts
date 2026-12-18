import type { VercelRequest, VercelResponse } from "@vercel/node";

export const config = {
  api: { responseLimit: false },
  maxDuration: 60,
};

/**
 * Self-contained B2 warm: MEGA → isites/ianasheed/…
 * GET /api/media-warm?key=…
 */
const AUDIO_EXT = /\.(mp3|m4a|wav|ogg|flac)$/i;
const IMAGE_EXT = /\.(jpe?g|png|webp|gif)$/i;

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

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    if (req.method === "OPTIONS") {
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
      return res.status(204).end();
    }
    if (req.method !== "GET") {
      res.setHeader("Allow", "GET, OPTIONS");
      return res.status(405).json({ ok: false, error: "Method not allowed" });
    }

    if (!env("MEGA_S4_ACCESS_KEY_ID") || !env("MEGA_S4_SECRET_KEY")) {
      return res.status(500).json({ ok: false, error: "MEGA credentials missing" });
    }
    if (!b2Enabled()) {
      return res.status(503).json({
        ok: false,
        error: "B2 cache disabled — set B2_ENABLED=true and B2_* secrets",
      });
    }

    const key = validateMediaKey(typeof req.query.key === "string" ? req.query.key : null);
    if (!key) return res.status(400).json({ ok: false, error: "Invalid key" });

    const { S3Client, GetObjectCommand, HeadObjectCommand, PutObjectCommand } = await import(
      "@aws-sdk/client-s3",
    );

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

    const b2 = new S3Client({
      region: env("B2_REGION", "us-east-005"),
      endpoint: env("B2_ENDPOINT"),
      forcePathStyle: env("B2_FORCE_PATH_STYLE", "true") !== "false",
      credentials: {
        accessKeyId: env("B2_KEY_ID"),
        secretAccessKey: env("B2_APPLICATION_KEY"),
      },
      requestChecksumCalculation: "WHEN_REQUIRED",
      responseChecksumValidation: "WHEN_REQUIRED",
    });

    const megaBucket = env("MEGA_S4_BUCKET", "ianasheed");
    const b2Bucket = env("B2_BUCKET");
    const cacheKey = b2ObjectKey(key);

    try {
      const head = await b2.send(new HeadObjectCommand({ Bucket: b2Bucket, Key: cacheKey }));
      const size = Number(head.ContentLength || 0);
      if (size > 0) {
        return res.status(200).json({
          ok: true,
          mediaKey: key,
          b2Key: cacheKey,
          bytes: size,
          skipped: true,
        });
      }
    } catch {
      /* miss — copy */
    }

    const obj = await mega.send(new GetObjectCommand({ Bucket: megaBucket, Key: key }));
    if (!obj.Body) return res.status(404).json({ ok: false, error: "MEGA object not found" });
    const body = Buffer.from(await obj.Body.transformToByteArray());

    await b2.send(
      new PutObjectCommand({
        Bucket: b2Bucket,
        Key: cacheKey,
        Body: body,
        ContentType: contentTypeForKey(key),
        ContentLength: body.length,
      }),
    );

    return res.status(200).json({
      ok: true,
      mediaKey: key,
      b2Key: cacheKey,
      bytes: body.length,
      skipped: false,
    });
  } catch (err) {
    console.error("[api/media-warm]", err);
    const message =
      err instanceof Error
        ? err.message || (err as { code?: string }).code || err.name || "Warm failed"
        : "Warm failed";
    return res.status(500).json({ ok: false, error: message });
  }
}
