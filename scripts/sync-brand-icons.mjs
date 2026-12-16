/**
 * Regenerate favicons, PWA icons, and og-share.jpg from public/logo.png.
 * Run: npm run brand-icons
 */
import { readFileSync, writeFileSync, copyFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import sharp from "sharp";
import pngToIco from "png-to-ico";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const site = JSON.parse(readFileSync(join(root, "site.config.json"), "utf8"));
const logoPath = join(root, "public", "logo.png");

if (!existsSync(logoPath)) {
  console.error("Missing public/logo.png — add the master logo first.");
  process.exit(1);
}

const iconSizes = [
  ["favicon-16x16.png", 16],
  ["favicon-32x32.png", 32],
  ["favicon-48x48.png", 48],
  ["apple-touch-icon.png", 180],
  ["android-chrome-192x192.png", 192],
  ["android-chrome-512x512.png", 512],
];

await Promise.all(
  iconSizes.map(([name, size]) =>
    sharp(logoPath)
      .resize(size, size, { fit: "fill", kernel: sharp.kernel.lanczos3 })
      .png()
      .toFile(join(root, "public", name)),
  ),
);

const favicon = await pngToIco(
  ["favicon-16x16.png", "favicon-32x32.png", "favicon-48x48.png"].map((name) =>
    join(root, "public", name),
  ),
);
writeFileSync(join(root, "public", "favicon.ico"), favicon);

const padding = 80;
const side = 630 - padding * 2;
const shareLogo = await sharp(logoPath)
  .resize(side, side, { fit: "fill", kernel: sharp.kernel.lanczos3 })
  .png()
  .toBuffer();

await sharp({
  create: {
    width: 1200,
    height: 630,
    channels: 3,
    background: site.themeColor,
  },
})
  .composite([{ input: shareLogo, left: padding, top: padding }])
  .jpeg()
  .toFile(join(root, "public", "og-share.jpg"));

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
