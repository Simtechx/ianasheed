import { readFileSync, writeFileSync } from "node:fs";

const site = JSON.parse(readFileSync(new URL("../site.config.json", import.meta.url), "utf8"));
const base = site.siteUrl.replace(/\/$/, "");
const ogImage = new URL(site.ogImage, `${base}/`).href;

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${base}/#website`,
      url: `${base}/`,
      name: site.name,
      description: site.description,
      inLanguage: site.locale || "en",
      publisher: { "@id": `${base}/#organization` },
    },
    {
      "@type": "Organization",
      "@id": `${base}/#organization`,
      name: site.shortName,
      url: `${base}/`,
      logo: {
        "@type": "ImageObject",
        url: new URL(site.logo, `${base}/`).href,
      },
    },
    {
      "@type": "WebApplication",
      "@id": `${base}/#app`,
      name: site.name,
      url: `${base}/`,
      applicationCategory: "MusicApplication",
      operatingSystem: "Web",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
  ],
};

const html = `<!doctype html>
<html lang="${site.locale || "en"}" class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${site.name}</title>
    <meta name="description" content="${site.description}" />
    <meta name="keywords" content="${site.keywords || ""}" />
    <meta name="author" content="${site.author || "Simtech X"}" />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <meta name="googlebot" content="index, follow, max-image-preview:large" />
    <meta name="theme-color" content="${site.themeColor}" />
    <meta name="application-name" content="${site.shortName}" />
    <meta name="apple-mobile-web-app-title" content="${site.shortName}" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="format-detection" content="telephone=no" />
    <meta name="msapplication-TileColor" content="${site.themeColor}" />
    <meta name="msapplication-TileImage" content="/android-chrome-512x512.png" />

    <link rel="canonical" href="${base}/" />
    <link rel="icon" href="/favicon.ico" sizes="any" />
    <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png" />
    <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
    <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
    <link rel="manifest" href="/site.webmanifest" />

    <link rel="preconnect" href="${site.megaS3Host || "https://s3.eu-amsterdam-2.megas4.com"}" crossorigin />
    <link rel="dns-prefetch" href="${site.megaS3Host || "https://s3.eu-amsterdam-2.megas4.com"}" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      rel="preload"
      as="style"
      href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Inter:wght@400;500;600&display=swap"
    />
    <link
      rel="stylesheet"
      href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Inter:wght@400;500;600&display=swap"
      media="print"
      onload="this.media='all'"
    />
    <noscript>
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Inter:wght@400;500;600&display=swap"
      />
    </noscript>
    <link rel="preload" as="image" href="/intro/beach-intro.webp" fetchpriority="high" />
    <link rel="preload" as="image" href="/apple-touch-icon.png" />

    <script>
      (function () {
        try {
          var stored = localStorage.getItem("ianasheed-theme");
          var dark = stored ? stored !== "light" : true;
          document.documentElement.classList.toggle("dark", dark);
          if (localStorage.getItem("ianasheed_sidebar_collapsed") === "1") {
            document.documentElement.classList.add("sidebar-collapsed");
          }
        } catch (e) {
          document.documentElement.classList.add("dark");
        }
      })();
    </script>

    <meta property="og:site_name" content="${site.shortName}" />
    <meta property="og:locale" content="${(site.locale || "en").replace("-", "_")}" />
    <meta property="og:url" content="${base}/" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="${site.name}" />
    <meta property="og:description" content="${site.description}" />
    <meta property="og:image" content="${ogImage}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${site.shortName} Audio Library logo" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${site.name}" />
    <meta name="twitter:description" content="${site.description}" />
    <meta name="twitter:image" content="${ogImage}" />
    <meta name="twitter:image:alt" content="${site.shortName} Audio Library logo" />

    <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`;

writeFileSync(new URL("../index.html", import.meta.url), html);
console.log("index.html regenerated from site.config.json");