import type { Plugin, PreviewServer, ViteDevServer } from "vite";
import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { loadEnv } from "vite";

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

  server.middlewares.use(async (req, res, next) => {
    if (!req.url?.startsWith("/api/media")) return next();

    try {
      const url = new URL(req.url, "http://localhost");
      const key = url.searchParams.get("key");
      if (!key) {
        res.statusCode = 400;
        res.end("Missing key");
        return;
      }

      if (!env.MEGA_S4_ACCESS_KEY_ID || !env.MEGA_S4_SECRET_KEY) {
        res.statusCode = 500;
        res.end("MEGA S4 credentials missing in .env");
        return;
      }

      const signed = await getSignedUrl(
        client,
        new GetObjectCommand({ Bucket: bucket, Key: key }),
        { expiresIn: 60 * 60 },
      );

      res.statusCode = 302;
      res.setHeader("Location", signed);
      res.setHeader("Cache-Control", "private, max-age=300");
      res.end();
    } catch (err) {
      res.statusCode = 500;
      res.end(err instanceof Error ? err.message : "Presign failed");
    }
  });
}

/** Dev/preview middleware: GET /api/media?key=… → redirect to MEGA S4 presigned URL */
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
