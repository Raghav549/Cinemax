import { moviePaths, xml } from "@/lib/sitemaps";
export async function GET(
  _: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  if (file === "pages.xml")
    return xml([
      "/",
      "/categories",
      "/privacy",
      "/copyright",
      "/attributions",
      "/disclaimer",
      "/license",
    ]);
  const match = /^movies-(0|[1-9]\d{0,4})\.xml$/.exec(file);
  if (match) {
    try {
      const paths = await moviePaths(Number(match[1]));
      if (paths.length) return xml(paths);
    } catch {
      return new Response(null, { status: 503 });
    }
  }
  return new Response(null, { status: 404 });
}
