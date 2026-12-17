import { siteUrl } from "@/lib/seo";

export type SitemapEntry = {
  url: string;
  lastModified?: Date | string;
  changeFrequency?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: number;
  image?: string;
  video?: string;
};

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toIso(value?: Date | string): string | undefined {
  if (!value) return undefined;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

export function sitemapXml(entries: SitemapEntry[]): string {
  const urls = entries
    .map((entry) => {
      const loc = entry.url.startsWith("http") ? entry.url : `${siteUrl()}${entry.url}`;
      const lastmod = toIso(entry.lastModified);
      const parts = [
        `  <url>`,
        `    <loc>${escapeXml(loc)}</loc>`,
        lastmod ? `    <lastmod>${lastmod}</lastmod>` : null,
        entry.changeFrequency ? `    <changefreq>${entry.changeFrequency}</changefreq>` : null,
        entry.priority !== undefined ? `    <priority>${entry.priority.toFixed(1)}</priority>` : null,
        entry.image
          ? `    <image:image><image:loc>${escapeXml(entry.image)}</image:loc></image:image>`
          : null,
        entry.video
          ? `    <video:video><video:player_loc>${escapeXml(entry.video)}</video:player_loc></video:video>`
          : null,
        `  </url>`,
      ]
        .filter(Boolean)
        .join("\n");
      return parts;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
${urls}
</urlset>
`;
}

export function sitemapIndexXml(sitemaps: Array<{ url: string; lastModified?: Date | string }>): string {
  const entries = sitemaps
    .map((sitemap) => {
      const loc = sitemap.url.startsWith("http") ? sitemap.url : `${siteUrl()}${sitemap.url}`;
      const lastmod = toIso(sitemap.lastModified);
      return [
        `  <sitemap>`,
        `    <loc>${escapeXml(loc)}</loc>`,
        lastmod ? `    <lastmod>${lastmod}</lastmod>` : null,
        `  </sitemap>`,
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</sitemapindex>
`;
}

export function xmlResponse(body: string, cacheSeconds = 3600): Response {
  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": `public, max-age=${cacheSeconds}, s-maxage=${cacheSeconds}, stale-while-revalidate=86400`,
    },
  });
}
