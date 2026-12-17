import { sitemapIndexXml, xmlResponse } from "@/lib/sitemap";

export const dynamic = "force-dynamic";

/**
 * Sitemap index at https://cinemaxtv.space/sitemap.xml. Each child sitemap
 * is maintained automatically from the database (movies, news, articles,
 * AI tools, AI models, utilities, rankings, static pages).
 */
export async function GET() {
  const now = new Date();
  const body = sitemapIndexXml([
    { url: "/sitemaps/pages.xml", lastModified: now },
    { url: "/sitemaps/movies.xml", lastModified: now },
    { url: "/sitemaps/news.xml", lastModified: now },
    { url: "/sitemaps/ai.xml", lastModified: now },
    { url: "/sitemaps/tools.xml", lastModified: now },
    { url: "/sitemaps/rankings.xml", lastModified: now },
  ]);
  return xmlResponse(body, 3600);
}
