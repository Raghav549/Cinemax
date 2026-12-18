import { sitemapXml, xmlResponse, type SitemapEntry } from "@/lib/sitemap";
import { withDb } from "@/db/with-db";
import { rankings } from "@/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

/** Ranking pages (Top 10 lists, best-of, trending). */
export async function GET() {
  let entries: SitemapEntry[] = [];
  try {
    const rows = await withDb((db) =>
      db
        .select({ slug: rankings.slug, updatedAt: rankings.updatedAt })
        .from(rankings)
        .where(eq(rankings.status, "published"))
        .limit(1000)
    );
    entries = rows.map((row) => ({
      url: `/rankings/${row.slug}`,
      lastModified: row.updatedAt ?? undefined,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));
  } catch {
    return new Response("Sitemap temporarily unavailable", {
      status: 503,
      headers: { "Retry-After": "300", "Cache-Control": "no-store" },
    });
  }
  return xmlResponse(sitemapXml(entries), 3600);
}
