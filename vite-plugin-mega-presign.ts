import type { Plugin, PreviewServer, ViteDevServer } from "vite";
import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { loadEnv } from "vite";
import { isValidMediaKey } from "./src/lib/media";

const SIGN_TTL_SEC = 60 * 60;
/** Serve cached signatures for most of their lifetime. */
const CACHE_TTL_MS = 50 * 60 * 1000;
const REDIRECT_CACHE_SEC = 45 * 60;

type SignedEntry = { url: string; expiresAt: number };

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
  return undefined;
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
  const client = new S3Client({
    region: env.MEGA_S4_REGION || "eu-amsterdam-2",
    endpoint: env.MEGA_S4_ENDPOINT,
    forcePathStyle: env.MEGA_S4_FORCE_PATH_STYLE !== "false",
    credentials: {
      accessKeyId: env.MEGA_S4_ACCESS_KEY_ID || "",
      secretAccessKey: env.MEGA_S4_SECRET_KEY || "",
    },
    // MEGA S4 rejects AWS SDK default flexible checksums on GetObject
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });
  const bucket = env.MEGA_S4_BUCKET || "ianasheed";
  const signedCache = new Map<string, SignedEntry>();
  const signingInflight = new Map<string, Promise<string>>();

  async function signKey(key: string): Promise<string> {
    const cached = signedCache.get(key);
    if (cached && Date.now() < cached.expiresAt) return cached.url;

    const existing = signingInflight.get(key);
    if (existing) return existing;

    const task = (async () => {
      const responseContentType = contentTypeForKey(key);
      const signed = await getSignedUrl(
        client,
        new GetObjectCommand({
          Bucket: bucket,
          Key: key,
          ...(responseContentType ? { ResponseContentType: responseContentType } : {}),
        }),
        { expiresIn: SIGN_TTL_SEC },
      );
      signedCache.set(key, { url: signed, expiresAt: Date.now() + CACHE_TTL_MS });
      return signed;
    })().finally(() => {
      signingInflight.delete(key);
    });

    signingInflight.set(key, task);
    return task;
  }

  function sendJson(res: import("http").ServerResponse, status: number, body: unknown) {
    res.statusCode = status;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "private, max-age=60");
    res.end(JSON.stringify(body));
  }

  server.middlewares.use(async (req, res, next) => {
    if (!req.url?.startsWith("/api/media")) return next();

    try {
      if (!env.MEGA_S4_ACCESS_KEY_ID || !env.MEGA_S4_SECRET_KEY) {
        res.statusCode = 503;
        res.end("Media service unavailable");
        return;
      }

      const url = new URL(req.url, "http://localhost");

      // POST /api/media/batch  { keys: string[] } → { urls: Record<string,string> }
      if (url.pathname === "/api/media/batch" && req.method === "POST") {
        const raw = await readBody(req);
        let keys: string[] = [];
        try {
          const parsed = JSON.parse(raw) as { keys?: unknown };
          keys = Array.isArray(parsed.keys) ? parsed.keys.filter((k): k is string => typeof k === "string") : [];
        } catch {
          sendJson(res, 400, { error: "Invalid JSON body" });
          return;
        }

        const limited = [...new Set(keys.filter(isValidMediaKey))].slice(0, 80);
        const urls: Record<string, string> = {};
        await Promise.all(
          limited.map(async (key) => {
            try {
              urls[key] = await signKey(key);
            } catch {
              // skip failed keys
            }
          }),
        );
        sendJson(res, 200, { urls });
        return;
      }

      if (url.pathname !== "/api/media" && !url.pathname.startsWith("/api/media?")) {
        // allow /api/media only (query on req.url)
      }

      const key = url.searchParams.get("key");
      if (!key || !isValidMediaKey(key)) {
        res.statusCode = 400;
        res.end("Invalid media key");
        return;
      }

      const signed = await signKey(key);
      const responseContentType = contentTypeForKey(key);

      if (url.searchParams.get("format") === "json") {
        sendJson(res, 200, { url: signed, key });
        return;
      }

      res.statusCode = 302;
      res.setHeader("Location", signed);
      res.setHeader("Cache-Control", `private, max-age=${REDIRECT_CACHE_SEC}`);
      if (responseContentType) res.setHeader("Content-Type", responseContentType);
      res.end();
    } catch {
      res.statusCode = 502;
      res.end("Media request failed");
    }
  });
}

/** Dev/preview middleware: GET /api/media?key=… → redirect or JSON signed URL */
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
