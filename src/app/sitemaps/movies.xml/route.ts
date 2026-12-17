import { sitemapXml, xmlResponse, type SitemapEntry } from "@/lib/sitemap";
import { withDb } from "@/db/with-db";
import { movies } from "@/db/schema";
import { notInArray } from "drizzle-orm";

export const dynamic = "force-dynamic";

/** Movie / series / anime detail pages with image + video sitemap entries. */
export async function GET() {
  let entries: SitemapEntry[] = [];
  try {
    const rows = await withDb((db) =>
      db
        .select({
          id: movies.id,
          posterUrl: movies.posterUrl,
          backdropUrl: movies.backdropUrl,
          videoUrl: movies.videoUrl,
          updatedAt: movies.createdAt,
        })
        .from(movies)
        .where(notInArray(movies.catalogStatus, ["verification_failed", "temporarily_unavailable"]))
        .limit(5000)
    );
    entries = rows.map((row) => ({
      url: `/movie/${row.id}`,
      lastModified: row.updatedAt ?? undefined,
      changeFrequency: "weekly" as const,
      priority: 0.8,
      image: row.posterUrl || row.backdropUrl || undefined,
      video: row.videoUrl && row.videoUrl.startsWith("http") ? row.videoUrl : undefined,
    }));
  } catch {
    // Database unavailable: serve an empty (but valid) sitemap rather than 500.
    entries = [];
  }
  return xmlResponse(sitemapXml(entries), 3600);
}
