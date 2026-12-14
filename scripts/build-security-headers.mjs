import { readFileSync, writeFileSync } from "node:fs";

const site = JSON.parse(readFileSync(new URL("../site.config.json", import.meta.url), "utf8"));
const mega = (site.megaS3Host || "https://s3.eu-amsterdam-2.megas4.com").replace(/\/$/, "");

const csp = [
  "default-src 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  `img-src 'self' data: blob: ${mega}`,
  `media-src 'self' blob: ${mega}`,
  `connect-src 'self' ${mega}`,
  "upgrade-insecure-requests",
].join("; ");

const headerBlock = `/*
  Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()
  Content-Security-Policy: ${csp}

/api/*
  X-Robots-Tag: noindex, nofollow
`;

writeFileSync(new URL("../public/_headers", import.meta.url), headerBlock);
console.log("public/_headers written");