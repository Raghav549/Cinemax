import { siteUrl, SITE_NAME, SITE_DESCRIPTION } from "@/lib/seo";
import { withDb } from "@/db/with-db";
import { articles } from "@/db/schema";
import { desc, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Main RSS 2.0 feed: latest published editorial content (news + articles). */
export async function GET() {
  const base = siteUrl();
  let items = "";
  try {
    const rows = await withDb((db) =>
      db
        .select({
          slug: articles.slug,
          title: articles.title,
          excerpt: articles.excerpt,
          kind: articles.kind,
          category: articles.category,
          publishedAt: articles.publishedAt,
          updatedAt: articles.updatedAt,
        })
        .from(articles)
        .where(eq(articles.status, "published"))
        .orderBy(desc(articles.publishedAt))
        .limit(50)
    );
    items = rows
      .map((row) => {
        const path = row.kind === "news" || row.kind === "ai-news" || row.kind === "tech-news" || row.kind === "entertainment-news"
          ? `/news/${row.slug}`
          : `/articles/${row.slug}`;
        const pubDate = row.publishedAt ? new Date(row.publishedAt).toUTCString() : new Date().toUTCString();
        return [
          `  <item>`,
          `    <title>${escapeXml(row.title)}</title>`,
          `    <link>${escapeXml(`${base}${path}`)}</link>`,
          `    <guid isPermaLink="true">${escapeXml(`${base}${path}`)}</guid>`,
          `    <description>${escapeXml(row.excerpt || row.title)}</description>`,
          row.category ? `    <category>${escapeXml(row.category)}</category>` : null,
          `    <pubDate>${pubDate}</pubDate>`,
          `  </item>`,
        ]
          .filter(Boolean)
          .join("\n");
      })
      .join("\n");
  } catch {
    items = "";
  }

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE_NAME)}</title>
    <link>${escapeXml(base)}</link>
    <description>${escapeXml(SITE_DESCRIPTION)}</description>
    <language>en</language>
    <atom:link href="${escapeXml(`${base}/feed.xml`)}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;
  return new Response(body, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
