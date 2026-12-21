/**
 * Canonical public origin and product name, shared by metadata, robots,
 * sitemap and JSON-LD. No production origin is hardcoded: SITE_URL wins,
 * then Vercel's production domain (bare host, set on production and
 * preview alike), then localhost for local development.
 */
function resolveSiteUrl(): string {
  const raw =
    process.env.SITE_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    "http://localhost:3000";
  const withProtocol = /^https?:\/\//.test(raw) ? raw : `https://${raw}`;
  return withProtocol.replace(/\/+$/, "");
}

export const siteUrl = resolveSiteUrl();

export const siteName = "Community Connect";
