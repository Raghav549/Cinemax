import { sitemapXml, xmlResponse, type SitemapEntry } from "@/lib/sitemap";
import { withDb } from "@/db/with-db";
import { articles } from "@/db/schema";
import { desc, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

/**
 * News + knowledge articles. Recent items (published within 2 days) are also
 * eligible for the Google News sitemap at /sitemaps/news-google.xml.
 */
export async function GET() {
  let entries: SitemapEntry[] = [];
  try {
    const rows = await withDb((db) =>
      db
        .select({
          slug: articles.slug,
          kind: articles.kind,
          coverUrl: articles.coverUrl,
          publishedAt: articles.publishedAt,
          updatedAt: articles.updatedAt,
        })
        .from(articles)
        .where(eq(articles.status, "published"))
        .orderBy(desc(articles.publishedAt))
        .limit(5000)
    );
    entries = rows.map((row) => ({
      url: row.kind === "news" || row.kind === "ai-news" || row.kind === "tech-news" || row.kind === "entertainment-news"
        ? `/news/${row.slug}`
        : `/articles/${row.slug}`,
      lastModified: row.updatedAt ?? row.publishedAt ?? undefined,
      changeFrequency: "daily" as const,
      priority: 0.7,
      image: row.coverUrl || undefined,
    }));
  } catch {
    // Do not turn a database outage into a successful, empty sitemap. Search
    // engines can retry a temporary 503; a 200 empty sitemap hides missing URLs.
    return new Response("Sitemap temporarily unavailable", {
      status: 503,
      headers: { "Retry-After": "300", "Cache-Control": "no-store" },
    });
  }
  return xmlResponse(sitemapXml(entries), 3600);
}
