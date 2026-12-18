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
      // Keep URL parameters crawlable unless a route has a deliberate canonical
      // and response-level noindex policy. In particular, do not block public
      // category, AI directory, news or article routes here: robots.txt cannot
      // remove an already indexed URL and disallowing them prevents Google from
      // seeing page-level canonical/noindex directives.
      // Public read APIs may be needed while Google renders a page. Sensitive
      // admin/session/event endpoints stay out of crawl discovery and remain
      // protected by server-side authorization independently of this file.
      disallow: [
        "/gate-keeper",
        "/api/admin/",
        "/api/watchlist",
        "/api/sponsor",
        "/api/seed",
        "/api/health",
        "/api/ads/event",
      ],
    },
    sitemap: `${base}/sitemap.xml`,
    host: "cinemaxtv.space",
  };
}
