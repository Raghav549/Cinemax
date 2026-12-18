import { sitemapXml, xmlResponse, type SitemapEntry } from "@/lib/sitemap";
import { withDb } from "@/db/with-db";
import { aiModels, aiTools } from "@/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

/** AI tools + AI models directory detail pages. */
export async function GET() {
  const entries: SitemapEntry[] = [];
  try {
    const [tools, models] = await Promise.all([
      withDb((db) =>
        db
          .select({ slug: aiTools.slug, imageUrl: aiTools.imageUrl, updatedAt: aiTools.updatedAt })
          .from(aiTools)
          .where(eq(aiTools.status, "published"))
          .limit(5000)
      ),
      withDb((db) =>
        db
          .select({ slug: aiModels.slug, imageUrl: aiModels.imageUrl, updatedAt: aiModels.updatedAt })
          .from(aiModels)
          .where(eq(aiModels.status, "published"))
          .limit(5000)
      ),
    ]);
    for (const tool of tools) {
      entries.push({
        url: `/ai-tools/${tool.slug}`,
        lastModified: tool.updatedAt ?? undefined,
        changeFrequency: "weekly" as const,
        priority: 0.8,
        image: tool.imageUrl || undefined,
      });
    }
    for (const model of models) {
      entries.push({
        url: `/ai-models/${model.slug}`,
        lastModified: model.updatedAt ?? undefined,
        changeFrequency: "weekly" as const,
        priority: 0.8,
        image: model.imageUrl || undefined,
      });
    }
  } catch {
    return new Response("Sitemap temporarily unavailable", {
      status: 503,
      headers: { "Retry-After": "300", "Cache-Control": "no-store" },
    });
  }
  return xmlResponse(sitemapXml(entries), 3600);
}
