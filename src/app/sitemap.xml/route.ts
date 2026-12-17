import { moviePages, xml } from "@/lib/sitemaps";
export async function GET() {
  try {
    const pages = await moviePages();
    return xml(
      [
        "/maps/pages.xml",
        ...Array.from({ length: pages }, (_, i) => `/maps/movies-${i}.xml`),
      ],
      true,
    );
  } catch {
    return new Response(null, {
      status: 503,
      headers: { "Retry-After": "300" },
    });
  }
}
