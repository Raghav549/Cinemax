export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: "https://cinemaxtv.space/sitemap.xml",
  };
}
