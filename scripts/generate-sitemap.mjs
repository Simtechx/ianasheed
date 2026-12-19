import { readFileSync, writeFileSync } from "node:fs";

const site = JSON.parse(readFileSync(new URL("../site.config.json", import.meta.url), "utf8"));
const baseUrl = site.siteUrl.replace(/\/$/, "");
const appSource = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8");
// Search results and personal listening pages are not discovery destinations.
const excludedPaths = new Set(["/search", "/favourites", "/recent", "/not-found"]);
const paths = [...new Set([...appSource.matchAll(/<Route\s+path="([^"]+)"/g)].map((match) => match[1]))]
  .filter((path) => path.startsWith("/") && !/[:*]/.test(path) && !excludedPaths.has(path))
  .filter((path) => !/^\/(admin|staff|internal|ops|console|manage|lovable|auth|api|webhooks)(\/|$)/.test(path));

const catalog = JSON.parse(readFileSync(new URL("../src/data/catalog.json", import.meta.url), "utf8"));
for (const artist of catalog.artists || []) {
  if (artist?.id) paths.push(`/artists/${artist.id}`);
}
for (const collectionId of ["c1", "c2", "c3", "c4", "c5", "c6"]) {
  paths.push(`/collections/${collectionId}`);
}

const uniquePaths = [...new Set(paths)];
if (!uniquePaths.includes("/")) throw new Error("The sitemap must include the public home route.");

// No lastmod: the project has no authoritative page-specific modification dates.
const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...uniquePaths.map((path) => `  <url><loc>${new URL(path, `${baseUrl}/`).href}</loc></url>`),
  "</urlset>",
  "",
].join("\n");

writeFileSync(new URL("../public/sitemap.xml", import.meta.url), xml);
console.log(`sitemap.xml written (${uniquePaths.length} public pages)`);