# Project decisions

- Generate `public/sitemap.xml` from static routes in `src/App.tsx` with `scripts/generate-sitemap.mjs` before dev and builds; exclude personal, search, and internal surfaces so discovery links remain public and useful. Extend the generator with the page's real data source if dynamic public routes are added.
- Omit sitemap `lastmod` unless authoritative page-specific content timestamps exist; build times are not content modification dates.
- Keep social-image tags on an absolute primary-domain URL for a compact 1200×630 rendition of the displayed brand image; external preview crawlers need a directly accessible image.