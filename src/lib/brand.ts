import site from "../../site.config.json";

/** Single source for in-app branding (favicons/manifest live in `public/`, generated from `public/logo.png`). */
export const SITE_URL = site.siteUrl.replace(/\/$/, "");
export const BRAND_NAME = site.shortName;
export const BRAND_TITLE = site.name;
export const BRAND_DESCRIPTION = site.description;
export const BRAND_THEME_COLOR = site.themeColor;
export const BRAND_LOGO_SRC = site.logo;
export const BRAND_OG_IMAGE = new URL(site.ogImage, `${SITE_URL}/`).href;