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
    // A partial index without the database-backed movie maps misrepresents the
    // URL inventory. Make the failure retryable rather than returning a
    // successful sitemap that silently omits eligible movie records.
    return new Response("Sitemap index temporarily unavailable", {
      status: 503,
      headers: { "Retry-After": "300", "Cache-Control": "no-store" },
    });
  }

  return xmlResponse(
    sitemapIndexXml(sitemapUrls.map((url) => ({ url }))),
    3600
  );
}
