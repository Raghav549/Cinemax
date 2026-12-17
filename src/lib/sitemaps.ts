import { getPool } from "@/db";
export const batch = 10000;
const visible = `catalog_status not in ('verification_failed','temporarily_unavailable')`;
export async function moviePages() {
  const { rows } = await getPool().query(
    `select count(*) from movies where ${visible}`,
  );
  return Math.ceil(Number(rows[0].count) / batch);
}
export async function moviePaths(page: number) {
  const { rows } = await getPool().query(
    `select id from movies where ${visible} order by id limit $1 offset $2`,
    [batch, page * batch],
  );
  return rows.map((row) => `/movie/${row.id}`);
}
// Only fixed paths and numeric database IDs are allowed here.
export function xml(paths: string[], index = false) {
  const root = index ? "sitemapindex" : "urlset";
  const tag = index ? "sitemap" : "url";
  const entries = paths
    .map((p) => `<${tag}><loc>https://cinemaxtv.space${p}</loc></${tag}>`)
    .join("");
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><${root} xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries}</${root}>`,
    {
      headers: {
        "Content-Type": "application/xml",
        "Cache-Control": "public, s-maxage=900",
      },
    },
  );
}
