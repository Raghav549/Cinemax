import type { Metadata } from "next";
import type { ReactNode } from "react";
import { loadTitleForShare, titleMetadata } from "@/lib/share-server";

/**
 * The playback experience remains client-interactive, while its metadata and
 * initial public title facts are generated server-side from the same indexed
 * database record. The shared loader safely degrades to generic metadata if the
 * database is not configured or temporarily unavailable.
 */
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const title = await loadTitleForShare(id);
  return titleMetadata(title, { title: "Title" }, `/movie/${id}`);
}

export default function MovieLayout({ children }: { children: ReactNode }) {
  return children;
}
