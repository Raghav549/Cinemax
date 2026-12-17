import type { Metadata } from "next";
import type { ReactNode } from "react";

/**
 * The private administration surface is never indexed: noindex/nofollow/
 * noarchive/nosnippet/noimageindex in metadata, plus X-Robots-Tag headers
 * from next.config.ts and middleware.ts. The route is additionally protected
 * server-side by middleware (valid admin session required for every page
 * except the login page itself).
 */
export const metadata: Metadata = {
  title: "Private",
  robots: {
    index: false,
    follow: false,
    noarchive: true,
    nosnippet: true,
    noimageindex: true,
    googleBot: {
      index: false,
      follow: false,
      noarchive: true,
      nosnippet: true,
      noimageindex: true,
    },
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
