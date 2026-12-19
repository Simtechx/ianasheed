import site from "../../site.config.json";
import { SITE_URL, BRAND_OG_IMAGE, BRAND_TITLE, BRAND_DESCRIPTION } from "@/lib/brand";

export type PageSeoConfig = {
  title: string;
  description?: string;
  path: string;
  noIndex?: boolean;
};

const BASE_TITLE = BRAND_TITLE;

const ROUTE_SEO: Record<string, Omit<PageSeoConfig, "path">> = {
  "/": {
    title: BASE_TITLE,
    description: BRAND_DESCRIPTION,
  },
  "/popular": {
    title: `Popular Anasheed — ${site.shortName}`,
    description: "Top vocal Anasheed listened to across the library.",
  },
  "/new": {
    title: `New Releases — ${site.shortName}`,
    description: "Latest additions to the Anasheed catalog.",
  },
  "/artists": {
    title: `Artists — ${site.shortName}`,
    description: "Browse Anasheed by artist and voice.",
  },
  "/collections": {
    title: `Collections — ${site.shortName}`,
    description: "Curated playlists of peaceful, uplifting Anasheed.",
  },
  "/languages": {
    title: `Languages — ${site.shortName}`,
    description: "Explore Arabic, English, Urdu, and more.",
  },
  "/kids": {
    title: `Kids Mode — ${site.shortName}`,
    description: "Safe, joyful Anasheed for young hearts.",
  },
  "/search": {
    title: `Search — ${site.shortName}`,
    description: "Search the Anasheed library.",
    noIndex: true,
  },
  "/favourites": {
    title: `Favourites — ${site.shortName}`,
    noIndex: true,
  },
  "/recent": {
    title: `Recent — ${site.shortName}`,
    noIndex: true,
  },
};

export function seoForPath(pathname: string): PageSeoConfig {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (path.startsWith("/artists/")) {
    return {
      title: `Artists — ${site.shortName}`,
      description: "Browse Anasheed by artist and voice.",
      path,
    };
  }
  if (path.startsWith("/collections/")) {
    return {
      title: `Collections — ${site.shortName}`,
      description: "Curated playlists of peaceful, uplifting Anasheed.",
      path,
    };
  }
  const match = ROUTE_SEO[path] ?? {
    title: `Page not found — ${site.shortName}`,
    description: BRAND_DESCRIPTION,
    noIndex: true,
  };
  return { ...match, path };
}

export function absoluteUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized === "/" ? "/" : normalized}`;
}

export function setDocumentMeta(config: PageSeoConfig) {
  const description = config.description ?? BRAND_DESCRIPTION;
  const canonical = absoluteUrl(config.path);
  const robots = config.noIndex ? "noindex, nofollow" : "index, follow, max-image-preview:large";

  document.title = config.title;

  const upsert = (selector: string, create: () => HTMLElement, apply: (el: HTMLElement) => void) => {
    let el = document.head.querySelector(selector) as HTMLElement | null;
    if (!el) {
      el = create();
      document.head.appendChild(el);
    }
    apply(el);
  };

  upsert(
    'meta[name="description"]',
    () => {
      const m = document.createElement("meta");
      m.setAttribute("name", "description");
      return m;
    },
    (el) => el.setAttribute("content", description),
  );

  upsert(
    'meta[name="robots"]',
    () => {
      const m = document.createElement("meta");
      m.setAttribute("name", "robots");
      return m;
    },
    (el) => el.setAttribute("content", robots),
  );

  upsert(
    'link[rel="canonical"]',
    () => {
      const l = document.createElement("link");
      l.setAttribute("rel", "canonical");
      return l;
    },
    (el) => el.setAttribute("href", canonical),
  );

  const og = [
    ["og:title", config.title],
    ["og:description", description],
    ["og:url", canonical],
    ["og:image", BRAND_OG_IMAGE],
  ] as const;

  for (const [prop, content] of og) {
    upsert(
      `meta[property="${prop}"]`,
      () => {
        const m = document.createElement("meta");
        m.setAttribute("property", prop);
        return m;
      },
      (el) => el.setAttribute("content", content),
    );
  }
}