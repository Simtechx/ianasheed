import { readFileSync, writeFileSync } from "node:fs";

const site = JSON.parse(readFileSync(new URL("../site.config.json", import.meta.url), "utf8"));
const base = site.siteUrl.replace(/\/$/, "");
const disallow = site.robotsDisallow ?? [];

const lines = [
  "User-agent: *",
  "Allow: /",
  ...disallow.map((path) => `Disallow: ${path}`),
  "",
  `Sitemap: ${base}/sitemap.xml`,
  "",
];

writeFileSync(new URL("../public/robots.txt", import.meta.url), lines.join("\n"));
console.log(`robots.txt written (disallow: ${disallow.length} paths)`);