import { sitemapIndexXml, xmlResponse } from "@/lib/sitemap";
import { moviePages } from "@/lib/sitemaps";

export const dynamic = "force-dynamic";

/**
 * Sitemap index for static pages, editorial content, directories and movies.
 * Movie URLs are chunked by the /maps routes so no sitemap exceeds the
 * standard URL-count limit. If the database is temporarily unavailable, the
 * remaining public sitemaps still remain discoverable.
 */
export async function GET() {
  const sitemapUrls = [
    "/sitemaps/pages.xml",
    "/sitemaps/news.xml",
    "/sitemaps/news-google.xml",
    "/sitemaps/ai.xml",
    "/sitemaps/tools.xml",
    "/sitemaps/rankings.xml",
  ];

  try {
    const pages = await moviePages();
    for (let page = 0; page < pages; page += 1) {
      sitemapUrls.push(`/maps/movies-${page}.xml`);
    }
  } catch {
    // The editorial and static child sitemaps remain discoverable even when
    // the movie database is temporarily unavailable.
  }

  return xmlResponse(
    sitemapIndexXml(sitemapUrls.map((url) => ({ url }))),
    3600
  );
}
