/**
 * Regenerate favicons, PWA icons, and og-share.jpg from public/logo.png.
 * Run: npm run brand-icons
 */
import { readFileSync, writeFileSync, copyFileSync, existsSync, unlinkSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const site = JSON.parse(readFileSync(join(root, "site.config.json"), "utf8"));
const logoPath = join(root, "public", "logo.png");

if (!existsSync(logoPath)) {
  console.error("Missing public/logo.png — add the master logo first.");
  process.exit(1);
}

const esc = (p) => p.replace(/'/g, "''");

const ps = `
Add-Type -AssemblyName System.Drawing
$src = [System.Drawing.Image]::FromFile('${esc(logoPath)}')
function Save-Png([int]$size, [string]$out) {
  $bmp = New-Object System.Drawing.Bitmap $size, $size
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.DrawImage($src, 0, 0, $size, $size)
  $g.Dispose()
  $bmp.Save($out, [System.Drawing.Imaging.ImageFormat]::Png)
  $bmp.Dispose()
}
Save-Png 16 '${esc(join(root, "public", "favicon-16x16.png"))}'
Save-Png 32 '${esc(join(root, "public", "favicon-32x32.png"))}'
Save-Png 48 '${esc(join(root, "public", "favicon-48x48.png"))}'
Save-Png 180 '${esc(join(root, "public", "apple-touch-icon.png"))}'
Save-Png 192 '${esc(join(root, "public", "android-chrome-192x192.png"))}'
Save-Png 512 '${esc(join(root, "public", "android-chrome-512x512.png"))}'
$og = New-Object System.Drawing.Bitmap 1200, 630
$bg = [System.Drawing.ColorTranslator]::FromHtml('${site.themeColor}')
$g2 = [System.Drawing.Graphics]::FromImage($og)
$g2.Clear($bg)
$pad = 80
$side = 630 - $pad * 2
$g2.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g2.DrawImage($src, $pad, $pad, $side, $side)
$g2.Dispose()
$og.Save('${esc(join(root, "public", "og-share.jpg"))}', [System.Drawing.Imaging.ImageFormat]::Jpeg)
$og.Dispose()
$src.Dispose()
`;

const resize = spawnSync("powershell", ["-NoProfile", "-Command", ps], { stdio: "inherit" });
if (resize.status !== 0) process.exit(resize.status ?? 1);

const icoOut = join(root, "scripts", "_favicon-out.mjs");
writeFileSync(
  icoOut,
  `
import pngToIco from 'png-to-ico';
import { writeFileSync } from 'node:fs';
const buf = await pngToIco([
  ${["favicon-16x16.png", "favicon-32x32.png", "favicon-48x48.png"]
    .map((f) => `'${join(root, "public", f).replace(/\\/g, "/")}'`)
    .join(",\n  ")}
]);
writeFileSync('${join(root, "public", "favicon.ico").replace(/\\/g, "/")}', buf);
`,
);

const ico = spawnSync("node", [icoOut], { cwd: root, stdio: "inherit", shell: false });
try {
  unlinkSync(icoOut);
} catch {
  /* ignore */
}
if (ico.status !== 0) process.exit(ico.status ?? 1);

copyFileSync(logoPath, join(root, "src", "assets", "logo.png"));

const manifest = {
  name: site.name,
  short_name: site.shortName,
  description: site.description,
  id: "/",
  start_url: "/",
  scope: "/",
  display: "standalone",
  background_color: site.themeColor,
  theme_color: site.themeColor,
  icons: [
    { src: "/android-chrome-192x192.png", sizes: "192x192", type: "image/png", purpose: "any" },
    { src: "/android-chrome-512x512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    { src: "/android-chrome-512x512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
  ],
};
writeFileSync(join(root, "public", "site.webmanifest"), `${JSON.stringify(manifest, null, 2)}\n`);

console.log("Brand icons synced from public/logo.png");
console.log(`OG image: ${site.siteUrl}${site.ogImage}`);