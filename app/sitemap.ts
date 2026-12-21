import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";
import { loadCachedPublishedEventSitemap } from "@/server/events/query";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticEntries: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/` },
    { url: `${siteUrl}/events` },
    { url: `${siteUrl}/faculties` },
    { url: `${siteUrl}/assistant` },
  ];

  // The try/catch lives outside the cached loader: a database failure
  // (e.g. the CI build's placeholder DB_URL) falls back to the static
  // entries instead of caching an empty sitemap until the next approve.
  try {
    const events = await loadCachedPublishedEventSitemap();
    return [
      ...staticEntries,
      ...events.map((event: { slug: string; publishedAt: Date | null }) => ({
        // Slugs are Arabic; the loc must be percent-encoded.
        url: encodeURI(`${siteUrl}/events/${event.slug}`),
        lastModified: event.publishedAt ?? undefined,
      })),
    ];
  } catch {
    return staticEntries;
  }
}
