import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const iquraanEnv = path.resolve(root, "..", "iquraan", ".env");
const siteEnv = path.join(root, ".env");

function parse(filePath) {
  const map = {};
  if (!fs.existsSync(filePath)) return map;
  for (const line of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const m = /^([A-Z0-9_]+)=(.*)$/.exec(line);
    if (m) map[m[1]] = m[2];
  }
  return map;
}

const src = parse(iquraanEnv);
const dest = parse(siteEnv);
const b2Keys = [
  "B2_ENABLED",
  "B2_KEY_NAME",
  "B2_KEY_ID",
  "B2_APPLICATION_KEY",
  "B2_BUCKET",
  "B2_REGION",
  "B2_ENDPOINT",
  "B2_FORCE_PATH_STYLE",
  "B2_PUBLIC_BASE_URL",
];
for (const k of b2Keys) {
  if (src[k] !== undefined) dest[k] = src[k];
}
dest.B2_CACHE_PREFIX = "ianasheed";
if (!dest.B2_ENABLED) dest.B2_ENABLED = "true";

const text = `# Local .env — do not commit. Names match Vercel / .env.example exactly.
# MEGA_S4_* = server-only (never VITE_). VITE_* = browser/build.

# ── Universal MEGA (shared across isites) ────────────────────
MEGA_S4_ACCESS_KEY_ID=${dest.MEGA_S4_ACCESS_KEY_ID || ""}
MEGA_S4_SECRET_KEY=${dest.MEGA_S4_SECRET_KEY || ""}
MEGA_S4_REGION=${dest.MEGA_S4_REGION || "eu-amsterdam-2"}
MEGA_S4_ENDPOINT=${dest.MEGA_S4_ENDPOINT || "https://s3.eu-amsterdam-2.megas4.com"}
MEGA_S4_FORCE_PATH_STYLE=${dest.MEGA_S4_FORCE_PATH_STYLE || "true"}

# ── Site MEGA (ianasheed) ────────────────────────────────────
MEGA_S4_BUCKET=${dest.MEGA_S4_BUCKET || "ianasheed"}
MEGA_S4_DATA_JSON_KEY=${dest.MEGA_S4_DATA_JSON_KEY || "data/bucket.json"}
VITE_SITE_URL=${dest.VITE_SITE_URL || "https://ianasheed.isites.co.za"}
VITE_MEGA_S4_PUBLIC_URL=${dest.VITE_MEGA_S4_PUBLIC_URL || "https://s3.eu-amsterdam-2.megas4.com/ianasheed"}
VITE_DATA_JSON_URL=${dest.VITE_DATA_JSON_URL || "https://s3.eu-amsterdam-2.megas4.com/ianasheed/data/bucket.json"}

# ── Backblaze B2 audio cache (from iquraan; objects under ianasheed/…) ──
# Flow: first play → MEGA; /api/media-warm copies to B2; later /api/media prefers B2.
B2_ENABLED=${dest.B2_ENABLED || "true"}
B2_KEY_NAME=${dest.B2_KEY_NAME || ""}
B2_KEY_ID=${dest.B2_KEY_ID || ""}
B2_APPLICATION_KEY=${dest.B2_APPLICATION_KEY || ""}
B2_BUCKET=${dest.B2_BUCKET || "isites"}
B2_CACHE_PREFIX=ianasheed
B2_REGION=${dest.B2_REGION || "us-east-005"}
B2_ENDPOINT=${dest.B2_ENDPOINT || "https://s3.us-east-005.backblazeb2.com"}
B2_FORCE_PATH_STYLE=${dest.B2_FORCE_PATH_STYLE || "true"}
B2_PUBLIC_BASE_URL=${dest.B2_PUBLIC_BASE_URL || ""}
`;

fs.writeFileSync(siteEnv, text);
console.log({
  b2Enabled: dest.B2_ENABLED,
  hasKey: Boolean(dest.B2_KEY_ID),
  hasAppKey: Boolean(dest.B2_APPLICATION_KEY),
  bucket: dest.B2_BUCKET,
  prefix: "ianasheed",
});
