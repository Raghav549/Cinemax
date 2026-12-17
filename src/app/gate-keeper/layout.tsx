import type { Metadata } from "next";
import type { ReactNode } from "react";

/**
 * The private administration surface is never indexed. Noindex directives are
 * repeated in response headers and robots.txt; the dashboard and admin APIs
 * also require a server-verified admin session.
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
