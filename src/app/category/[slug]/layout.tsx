import type { Metadata } from "next";
import type { ReactNode } from "react";
import { COLLECTION_SPECS } from "@/lib/movies";
import { PLATFORM_BY_ID, platformIdFromSlug } from "@/lib/platforms";
import { canonical } from "@/lib/seo";

type LayoutProps = { children: ReactNode; params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: LayoutProps): Promise<Metadata> {
  const { slug: rawSlug } = await params;
  const slug = decodeURIComponent(rawSlug).toLowerCase();
  const platformId = platformIdFromSlug(slug);
  const platform = platformId ? PLATFORM_BY_ID.get(platformId) : undefined;
  const collection = COLLECTION_SPECS.find((item) => item.slug === slug);
  const name = platform?.name ?? collection?.name ?? slug.replace(/-/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
  const description = platform
    ? `Browse CineMax catalogue titles associated with ${platform.name}. Availability can vary by region; check the official service for current access.`
    : collection?.description ?? `Browse the CineMax ${name} collection, with catalogue details and related entertainment categories.`;
  const path = `/category/${encodeURIComponent(slug)}`;
  return {
    title: `${name} — Movies and Series Collection`,
    description,
    alternates: { canonical: path },
    openGraph: { title: `${name} · CineMax`, description, url: canonical(path), type: "website" },
  };
}

export default function CategoryLayout({ children }: { children: ReactNode }) {
  return children;
}
