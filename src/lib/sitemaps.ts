import { getPool } from "@/db";
import type { SitemapEntry } from "@/lib/sitemap";

export const batch = 10_000;
const visible = `catalog_status not in ('verification_failed','temporarily_unavailable')`;

export async function moviePages(): Promise<number> {
  const { rows } = await getPool().query<{ count: string }>(
    `select count(*) from movies where ${visible}`,
  );
  return Math.ceil(Number(rows[0]?.count ?? 0) / batch);
}

export async function movieEntries(page: number): Promise<SitemapEntry[]> {
  const { rows } = await getPool().query<{
    id: number;
    poster_url: string | null;
    created_at: Date | string | null;
  }>(
    `select id, poster_url, created_at from movies where ${visible} order by id limit $1 offset $2`,
    [batch, page * batch],
  );
  return rows.map((row) => ({
    url: `/movie/${row.id}`,
    lastModified: row.created_at ?? undefined,
    changeFrequency: "monthly",
    priority: 0.6,
    image: row.poster_url || undefined,
  }));
}
