import { movieEntries } from "@/lib/sitemaps";
import { sitemapXml, xmlResponse } from "@/lib/sitemap";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  if (file === "pages.xml")
    return xmlResponse(sitemapXml([
      { url: "/", priority: 1 },
      { url: "/categories", priority: 0.8 },
      { url: "/privacy", priority: 0.4 },
      { url: "/copyright", priority: 0.4 },
      { url: "/attributions", priority: 0.4 },
      { url: "/disclaimer", priority: 0.4 },
      { url: "/license", priority: 0.4 },
    ]));
  const match = /^movies-(0|[1-9]\d{0,4})\.xml$/.exec(file);
  if (match) {
    try {
      const entries = await movieEntries(Number(match[1]));
      if (entries.length) return xmlResponse(sitemapXml(entries));
    } catch {
      return new Response("Movie sitemap temporarily unavailable", {
        status: 503,
        headers: { "Retry-After": "300", "Cache-Control": "no-store" },
      });
    }
  }
  return new Response(null, { status: 404 });
}
