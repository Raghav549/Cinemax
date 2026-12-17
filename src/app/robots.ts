import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

/**
 * Public pages, including AI discovery content, are crawlable. Private admin
 * and internal API paths are excluded for every crawler. robots.txt is only a
 * crawl directive; auth and noindex response headers enforce privacy.
 */
export default function robots(): MetadataRoute.Robots {
  const base = siteUrl();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/gate-keeper",
        "/api/",
        "/search?",
        "/category/?",
        "/ai-tools?",
        "/ai-models?",
        "/news?",
        "/articles?",
        "/tools?",
        "/rankings?",
      ],
    },
    sitemap: `${base}/sitemap.xml`,
    host: "cinemaxtv.space",
  };
}
