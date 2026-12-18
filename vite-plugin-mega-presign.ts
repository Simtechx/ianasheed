/** Dev/preview middleware: /api/media (+ B2 prefer) + /api/media-warm + /api/media/batch */
import type { Plugin, PreviewServer, ViteDevServer } from "vite";
import {
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { loadEnv } from "vite";
import { isValidMediaKey } from "./src/lib/media";

const IMAGE_EXT = /\.(jpe?g|png|webp|gif)$/i;
const AUDIO_EXT = /\.(mp3|m4a|wav|ogg|flac)$/i;
const MAX_CHUNK = 2 * 1024 * 1024;

function contentTypeForKey(key: string): string | undefined {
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
  return undefined;
}

function isImageKey(key: string) {
  return IMAGE_EXT.test(key);
}

function validateMediaKey(key: string | null | undefined): string | null {
  if (!key || !isValidMediaKey(key)) return null;
  if (!AUDIO_EXT.test(key) && !IMAGE_EXT.test(key)) return null;
  return key;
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

function createS3(env: Record<string, string>) {
  return new S3Client({
    region: env.MEGA_S4_REGION || "eu-amsterdam-2",
    endpoint: env.MEGA_S4_ENDPOINT,
    forcePathStyle: env.MEGA_S4_FORCE_PATH_STYLE !== "false",
    credentials: {
      accessKeyId: env.MEGA_S4_ACCESS_KEY_ID || "",
      secretAccessKey: env.MEGA_S4_SECRET_KEY || "",
    },
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });
}

function b2Enabled(env: Record<string, string>) {
  return (
    env.B2_ENABLED === "true" &&
    Boolean(env.B2_KEY_ID && env.B2_APPLICATION_KEY && env.B2_BUCKET && env.B2_ENDPOINT)
  );
}

function b2ObjectKey(env: Record<string, string>, mediaKey: string) {
  const prefix = (env.B2_CACHE_PREFIX || "ianasheed").replace(/^\/+|\/+$/g, "");
  return `${prefix}/${mediaKey.replace(/^\/+/, "")}`;
}

function createB2(env: Record<string, string>) {
  return new S3Client({
    region: env.B2_REGION || "us-east-005",
    endpoint: env.B2_ENDPOINT,
    forcePathStyle: env.B2_FORCE_PATH_STYLE !== "false",
    credentials: {
      accessKeyId: env.B2_KEY_ID || "",
      secretAccessKey: env.B2_APPLICATION_KEY || "",
    },
    maxAttempts: 1,
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });
}

function json(res: import("http").ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.end(JSON.stringify(body));
}

function readBody(req: import("http").IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on("data", (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function attachPresignMiddleware(server: ViteDevServer | PreviewServer, mode: string) {
  const env = loadEnv(mode, process.cwd(), "");
  const client = createS3(env);
  const bucket = env.MEGA_S4_BUCKET || "ianasheed";

  server.middlewares.use(async (req, res, next) => {
    if (!req.url) return next();
    const url = new URL(req.url, "http://localhost");
    const pathname = url.pathname;

    const isMedia = pathname === "/api/media" || pathname.startsWith("/api/media?");
    const isWarm = pathname === "/api/media-warm";
    const isBatch = pathname === "/api/media/batch";
    if (!isMedia && !isWarm && !isBatch) return next();

    try {
      if (req.method === "OPTIONS") {
        res.statusCode = 204;
        res.setHeader("Access-Control-Allow-Origin", "*");
        res.setHeader("Access-Control-Allow-Methods", "GET, HEAD, POST, OPTIONS");
        res.setHeader("Access-Control-Allow-Headers", "Range, Content-Type");
        res.end();
        return;
      }

      if (!env.MEGA_S4_ACCESS_KEY_ID || !env.MEGA_S4_SECRET_KEY) {
        if (isWarm || isBatch) return json(res, 500, { ok: false, error: "MEGA credentials missing" });
        res.statusCode = 500;
        res.end("MEGA S4 credentials missing in .env");
        return;
      }

      // POST /api/media/batch → same-origin proxy URLs (covers / prefetch)
      if (isBatch && req.method === "POST") {
        const raw = await readBody(req);
        let keys: string[] = [];
        try {
          const parsed = JSON.parse(raw) as { keys?: unknown };
          keys = Array.isArray(parsed.keys)
            ? parsed.keys.filter((k): k is string => typeof k === "string")
            : [];
        } catch {
          return json(res, 400, { error: "Invalid JSON body" });
        }
        const limited = [...new Set(keys.filter((k) => Boolean(validateMediaKey(k))))].slice(0, 80);
        const urls: Record<string, string> = {};
        for (const key of limited) {
          urls[key] = `/api/media?key=${encodeURIComponent(key)}`;
        }
        return json(res, 200, { urls });
      }

      if (req.method !== "GET" && req.method !== "HEAD") {
        res.statusCode = 405;
        res.setHeader("Allow", "GET, HEAD, OPTIONS");
        res.end("Method not allowed");
        return;
      }

      const rawKey = url.searchParams.get("key");

      if (isWarm) {
        if (!b2Enabled(env)) {
          return json(res, 503, {
            ok: false,
            error: "B2 cache disabled — set B2_ENABLED=true and B2_* in .env",
          });
        }
        const key = validateMediaKey(rawKey);
        if (!key) return json(res, 400, { ok: false, error: "Invalid key" });

        const b2 = createB2(env);
        const cacheKey = b2ObjectKey(env, key);
        try {
          const existing = await b2.send(
            new HeadObjectCommand({ Bucket: env.B2_BUCKET, Key: cacheKey }),
          );
          const size = Number(existing.ContentLength || 0);
          if (size > 0) {
            return json(res, 200, {
              ok: true,
              mediaKey: key,
              b2Key: cacheKey,
              bytes: size,
              skipped: true,
            });
          }
        } catch {
          /* miss */
        }

        const obj = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
        if (!obj.Body) return json(res, 404, { ok: false, error: "MEGA object not found" });
        const body = Buffer.from(await obj.Body.transformToByteArray());
        await b2.send(
          new PutObjectCommand({
            Bucket: env.B2_BUCKET,
            Key: cacheKey,
            Body: body,
            ContentType: contentTypeForKey(key) || "application/octet-stream",
            ContentLength: body.length,
          }),
        );
        return json(res, 200, {
          ok: true,
          mediaKey: key,
          b2Key: cacheKey,
          bytes: body.length,
          skipped: false,
        });
      }

      const key = validateMediaKey(rawKey);
      if (!key) {
        res.statusCode = 400;
        res.end("Invalid media key");
        return;
      }

      if (url.searchParams.get("format") === "json") {
        return json(res, 200, {
          url: `/api/media?key=${encodeURIComponent(key)}`,
          key,
        });
      }

      const responseContentType = contentTypeForKey(key);
      const rangeHeader = typeof req.headers.range === "string" ? req.headers.range : undefined;

      let cache: "b2" | "mega" = "mega";
      let size = 0;
      let b2: S3Client | null = null;
      let cacheKey = "";
      if (b2Enabled(env)) {
        b2 = createB2(env);
        cacheKey = b2ObjectKey(env, key);
        try {
          const b2Head = await b2.send(
            new HeadObjectCommand({ Bucket: env.B2_BUCKET, Key: cacheKey }),
            { abortSignal: AbortSignal.timeout(2500) },
          );
          size = Number(b2Head.ContentLength || 0);
          if (size > 0) cache = "b2";
        } catch {
          size = 0;
        }
      }
      if (size <= 0) {
        const head = await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
        size = Number(head.ContentLength || 0);
        cache = "mega";
      }

      if (req.method === "HEAD") {
        res.statusCode = 200;
        res.setHeader("Accept-Ranges", "bytes");
        res.setHeader("Content-Length", String(size));
        if (responseContentType) res.setHeader("Content-Type", responseContentType);
        res.setHeader(
          "Cache-Control",
          isImageKey(key) ? "public, max-age=86400" : "private, max-age=300",
        );
        res.setHeader("X-Media-Cache", cache);
        res.end();
        return;
      }

      if (isImageKey(key)) {
        const signer = cache === "b2" && b2 ? b2 : client;
        const objectKey = cache === "b2" ? cacheKey : key;
        const objectBucket = cache === "b2" ? env.B2_BUCKET : bucket;
        const signed = await getSignedUrl(
          signer,
          new GetObjectCommand({
            Bucket: objectBucket,
            Key: objectKey,
            ...(responseContentType ? { ResponseContentType: responseContentType } : {}),
          }),
          { expiresIn: 60 * 60 },
        );
        res.statusCode = 302;
        res.setHeader("Location", signed);
        res.setHeader("Cache-Control", "public, max-age=86400");
        res.setHeader("X-Media-Cache", cache);
        if (responseContentType) res.setHeader("Content-Type", responseContentType);
        res.end();
        return;
      }

      if (size <= 0) {
        res.statusCode = 404;
        res.end("Not found");
        return;
      }

      const range =
        parseRange(rangeHeader, size) ?? { start: 0, end: Math.min(size - 1, MAX_CHUNK - 1) };
      const source = cache === "b2" && b2 ? b2 : client;
      const objectKey = cache === "b2" ? cacheKey : key;
      const objectBucket = cache === "b2" ? env.B2_BUCKET : bucket;
      const obj = await source.send(
        new GetObjectCommand({
          Bucket: objectBucket,
          Key: objectKey,
          Range: `bytes=${range.start}-${range.end}`,
        }),
      );
      if (!obj.Body) {
        res.statusCode = 404;
        res.end("Not found");
        return;
      }
      const body = Buffer.from(await obj.Body.transformToByteArray());
      res.statusCode = 206;
      res.setHeader("Accept-Ranges", "bytes");
      res.setHeader("Content-Range", `bytes ${range.start}-${range.end}/${size}`);
      res.setHeader("Content-Length", String(body.length));
      res.setHeader("Cache-Control", "private, max-age=300");
      res.setHeader("X-Media-Cache", cache);
      if (responseContentType) res.setHeader("Content-Type", responseContentType);
      res.end(body);
    } catch (err) {
      console.error("[vite media]", err);
      if (pathname === "/api/media-warm") {
        return json(res, 500, {
          ok: false,
          error: err instanceof Error ? err.message : "Warm failed",
        });
      }
      res.statusCode = 500;
      res.end("Media request failed");
    }
  });
}

/** Dev/preview: /api/media (+ B2 prefer under ianasheed/) + /api/media-warm */
export function megaPresignPlugin(mode: string): Plugin {
  return {
    name: "mega-presign",
    configureServer(server) {
      attachPresignMiddleware(server, mode);
    },
    configurePreviewServer(server) {
      attachPresignMiddleware(server, mode);
    },
  };
}
