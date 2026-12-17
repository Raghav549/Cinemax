import { sitemapXml, xmlResponse, type SitemapEntry } from "@/lib/sitemap";

export const dynamic = "force-dynamic";

const STATIC_PAGES: SitemapEntry[] = [
  { url: "/", changeFrequency: "daily", priority: 1 },
  { url: "/categories", changeFrequency: "weekly", priority: 0.8 },
  { url: "/search", changeFrequency: "weekly", priority: 0.5 },
  { url: "/watchlist", changeFrequency: "monthly", priority: 0.4 },
  { url: "/news", changeFrequency: "daily", priority: 0.9 },
  { url: "/ai-tools", changeFrequency: "daily", priority: 0.9 },
  { url: "/ai-models", changeFrequency: "daily", priority: 0.9 },
  { url: "/articles", changeFrequency: "daily", priority: 0.8 },
  { url: "/tools", changeFrequency: "weekly", priority: 0.9 },
  { url: "/rankings", changeFrequency: "weekly", priority: 0.8 },
  { url: "/compare", changeFrequency: "weekly", priority: 0.6 },
  { url: "/about", changeFrequency: "monthly", priority: 0.6 },
  { url: "/contact", changeFrequency: "monthly", priority: 0.5 },
  { url: "/editorial-policy", changeFrequency: "monthly", priority: 0.5 },
  { url: "/fact-checking", changeFrequency: "monthly", priority: 0.5 },
  { url: "/corrections", changeFrequency: "monthly", priority: 0.5 },
  { url: "/advertising", changeFrequency: "monthly", priority: 0.4 },
  { url: "/privacy", changeFrequency: "monthly", priority: 0.4 },
  { url: "/license", changeFrequency: "monthly", priority: 0.4 },
  { url: "/copyright", changeFrequency: "monthly", priority: 0.4 },
  { url: "/attributions", changeFrequency: "monthly", priority: 0.4 },
  { url: "/disclaimer", changeFrequency: "monthly", priority: 0.4 },
];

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

export async function GET() {
  const entries: SitemapEntry[] = [
    ...STATIC_PAGES,
    ...TOOL_SLUGS.map((slug) => ({
      url: `/tools/${slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
  return xmlResponse(sitemapXml(entries), 86400);
}
