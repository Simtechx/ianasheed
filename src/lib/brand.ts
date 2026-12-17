import site from "../../site.config.json";

/** Single source for in-app branding (favicons/manifest live in `public/`, generated from `public/logo.png`). */
export const SITE_URL = site.siteUrl.replace(/\/$/, "");
export const BRAND_NAME = site.shortName;
export const BRAND_TITLE = site.name;
export const BRAND_DESCRIPTION = site.description;
export const BRAND_THEME_COLOR = site.themeColor;
/** Compact in-app mark (full `site.logo` stays for OG/schema). */
export const BRAND_LOGO_SRC = "/apple-touch-icon.png";
export const BRAND_LOGO_FULL_SRC = site.logo;
export const BRAND_OG_IMAGE = new URL(site.ogImage, `${SITE_URL}/`).href;