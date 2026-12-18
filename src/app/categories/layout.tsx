import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Explore Movies and Series",
  description: "Browse CineMax movie and series collections by genre, format, language, platform and release status.",
  alternates: { canonical: "/categories" },
};
export default function Layout({ children }: { children: ReactNode }) { return children; }
