import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  allowedDevOrigins: ["*.e2b.app"],
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host" as const, value: "www\\.cinemaxtv\\.space" }],
        destination: "https://cinemaxtv.space/:path*",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/cinemax-worker.js",
        headers: [{ key: "Cache-Control", value: "no-cache" }],
      },
      ...["/gate-keeper/:path*", "/api/:path*", "/watchlist", "/search"].map(
        (source) => ({
          source,
          headers: [
            {
              key: "X-Robots-Tag",
              value: "noindex, nofollow, noarchive, nosnippet, noimageindex",
            },
          ],
        }),
      ),
      {
        source: "/sw.js",
        headers: [
          // Reject legacy root-scope update checks without executing the vendor script.
          { key: "Service-Worker-Allowed", value: "/verification-only/" },
          {
            key: "Content-Type",
            value: "application/javascript; charset=utf-8",
          },
          { key: "Cache-Control", value: "no-cache" },
        ],
      },
      {
        source: "/.well-known/assetlinks.json",
        headers: [
          { key: "Content-Type", value: "application/json" },
          { key: "Cache-Control", value: "no-cache" },
        ],
      },
      {
        source: "/manifest.json",
        headers: [{ key: "Content-Type", value: "application/manifest+json" }],
      },
    ];
  },
};

export default nextConfig;
