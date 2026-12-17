import type { S3Client } from "@aws-sdk/client-s3";

const IMAGE_EXT = /\.(jpe?g|png|webp|gif)$/i;

/** Reject path traversal and malformed keys before touching MEGA. */
export function isValidMediaKey(key: string): boolean {
  if (!key || key.length > 2048) return false;
  if (key.startsWith("/") || key.includes("..") || key.includes("\\") || key.includes("\0")) return false;
  if (/^https?:\/\//i.test(key)) return false;
  return true;
}

export function isImageKey(key: string) {
  return IMAGE_EXT.test(key);
}

export function env(name: string, fallback = ""): string {
  return process.env[name] || fallback;
}

export function bucketName() {
  return env("MEGA_S4_BUCKET", "ianasheed");
}

export function hasCredentials() {
  return Boolean(env("MEGA_S4_ACCESS_KEY_ID") && env("MEGA_S4_SECRET_KEY"));
}

export function contentTypeForKey(key: string): string {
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

export function parseRange(header: string | undefined, size: number) {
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

/** Lazy-load AWS SDK so credential/json routes do not crash on import. */
export async function createS3(): Promise<S3Client> {
  const { S3Client } = await import("@aws-sdk/client-s3");
  return new S3Client({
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
}

export async function headSize(client: S3Client, bucket: string, key: string) {
  const { HeadObjectCommand } = await import("@aws-sdk/client-s3");
  const head = await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }));
  return Number(head.ContentLength || 0);
}

export async function getObjectBytes(
  client: S3Client,
  bucket: string,
  key: string,
  range?: { start: number; end: number },
) {
  const { GetObjectCommand } = await import("@aws-sdk/client-s3");
  const obj = await client.send(
    new GetObjectCommand({
      Bucket: bucket,
      Key: key,
      ...(range ? { Range: `bytes=${range.start}-${range.end}` } : {}),
    }),
  );
  if (!obj.Body) return Buffer.alloc(0);
  return Buffer.from(await obj.Body.transformToByteArray());
}

/** Same-origin playable URL — MEGA objects are private. */
export function proxyMediaUrl(key: string) {
  return `/api/media?key=${encodeURIComponent(key)}`;
}
