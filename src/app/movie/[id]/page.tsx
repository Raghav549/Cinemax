import { loadTitleForShare } from "@/lib/share-server";
import MovieShell from "./MovieShell";

type PageProps = { params: Promise<{ id: string }> };

/**
 * The detail UI still owns playback and client-side state, but the public title
 * record is also rendered on the server. Search crawlers and no-JS visitors
 * therefore receive useful title content before the catalogue hydrates.
 */
export default async function MoviePage({ params }: PageProps) {
  const { id } = await params;
  const title = await loadTitleForShare(id);
  return <MovieShell id={id} params={params} title={title} />;
}
