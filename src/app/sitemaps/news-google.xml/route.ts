import { siteUrl } from "@/lib/seo";
import { withDb } from "@/db/with-db";
import { articles } from "@/db/schema";
import { and, desc, eq, gte, inArray } from "drizzle-orm";

export const dynamic = "force-dynamic";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Google News sitemap: only news-kind articles published within the last
 * 2 days, as required by Google News. Full coverage lives in /sitemaps/news.xml.
 */
export async function GET() {
  let items = "";
  try {
    const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
    const rows = await withDb((db) =>
      db
        .select({
          slug: articles.slug,
          title: articles.title,
          publishedAt: articles.publishedAt,
        })
        .from(articles)
        .where(
          and(
            eq(articles.status, "published"),
            inArray(articles.kind, ["news", "ai-news", "tech-news", "entertainment-news"]),
            gte(articles.publishedAt, twoDaysAgo)
          )
        )
        .orderBy(desc(articles.publishedAt))
        .limit(1000)
    );
    items = rows
      .map((row) => {
        const published = row.publishedAt ? new Date(row.publishedAt).toISOString() : new Date().toISOString();
        return [
          `  <url>`,
          `    <loc>${escapeXml(`${siteUrl()}/news/${row.slug}`)}</loc>`,
          `    <news:news>`,
          `      <news:publication>`,
          `        <news:name>CineMax</news:name>`,
          `        <news:language>en</news:language>`,
          `      </news:publication>`,
          `      <news:publication_date>${published}</news:publication_date>`,
          `      <news:title>${escapeXml(row.title)}</news:title>`,
          `    </news:news>`,
          `  </url>`,
        ].join("\n");
      })
      .join("\n");
  } catch {
    return new Response("News sitemap temporarily unavailable", {
      status: 503,
      headers: { "Retry-After": "300", "Cache-Control": "no-store" },
    });
  }

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${items}
</urlset>
`;
  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=1800, s-maxage=1800, stale-while-revalidate=86400",
    },
  });
}
