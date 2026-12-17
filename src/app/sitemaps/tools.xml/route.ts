import { sitemapXml, xmlResponse, type SitemapEntry } from "@/lib/sitemap";

export const dynamic = "force-dynamic";

const TOOL_SLUGS = [
  "subtitle-time-machine",
  "marathon-planner",
  "color-palette-extractor",
  "ai-hardware-calculator",
  "token-analyzer",
  "video-storage-calculator",
  "metadata-cleaner",
  "text-diff-detector",
  "qr-studio",
  "screen-crop-simulator",
];

/** The ten free online utilities. */
export async function GET() {
  const entries: SitemapEntry[] = TOOL_SLUGS.map((slug) => ({
    url: `/tools/${slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));
  return xmlResponse(sitemapXml(entries), 86400);
}
