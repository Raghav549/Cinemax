import type { Metadata } from "next";
import HomeClient from "./HomeClient";
import { siteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    url: siteUrl(),
    type: "website",
    title: "CineMax — Movies, Series, Anime, AI & Online Tools",
    description: "Explore entertainment, technology and useful browser-based tools on CineMax.",
  },
};

export default function HomePage() {
  return <HomeClient />;
}
