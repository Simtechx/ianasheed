import type { Plugin, PreviewServer, ViteDevServer } from "vite";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

function readCspFromHeadersFile(): string | undefined {
  try {
    const headersPath = join(dirname(fileURLToPath(import.meta.url)), "public", "_headers");
    const text = readFileSync(headersPath, "utf8");
    const match = text.match(/Content-Security-Policy:\s*(.+)/);
    return match?.[1]?.trim();
  } catch {
    return undefined;
  }
}

function applySecurityHeaders(
  server: ViteDevServer | PreviewServer,
  options: { csp?: string; isDev: boolean },
) {
  const csp =
    options.csp ||
    (options.isDev
      ? undefined
      : "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https://s3.eu-amsterdam-2.megas4.com; media-src 'self' blob: https://s3.eu-amsterdam-2.megas4.com; connect-src 'self' ws: wss: https://s3.eu-amsterdam-2.megas4.com");

  server.middlewares.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader(
      "Permissions-Policy",
      "accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()",
    );
    if (req.url?.startsWith("/api/")) {
      res.setHeader("X-Robots-Tag", "noindex, nofollow");
    }
    if (csp && !options.isDev) {
      res.setHeader("Content-Security-Policy", csp);
    }
    next();
  });
}

/** Security headers for Vite preview (production-like). Dev omits CSP for HMR. */
export function securityHeadersPlugin(mode: string): Plugin {
  const isDev = mode === "development";
  const csp = readCspFromHeadersFile();

  return {
    name: "security-headers",
    configureServer(server) {
      applySecurityHeaders(server, { isDev: true });
    },
    configurePreviewServer(server) {
      applySecurityHeaders(server, { isDev: false, csp });
    },
  };
}