import { withDb } from "@/db/with-db";
import { articles, aiModels, aiTools, modelVersions, rankings } from "@/db/schema";
import { and, desc, eq, ilike, or, type SQL } from "drizzle-orm";

export type ArticleRow = typeof articles.$inferSelect;
export type AiToolRow = typeof aiTools.$inferSelect;
export type AiModelRow = typeof aiModels.$inferSelect;
export type RankingRow = typeof rankings.$inferSelect;

export const NEWS_KINDS = ["news", "ai-news", "tech-news", "entertainment-news"] as const;

export function isNewsKind(kind: string | null | undefined): boolean {
  return Boolean(kind && (NEWS_KINDS as readonly string[]).includes(kind));
}

export function articlePath(article: Pick<ArticleRow, "slug" | "kind">): string {
  return isNewsKind(article.kind) ? `/news/${article.slug}` : `/articles/${article.slug}`;
}

// ---------------------------------------------------------------------------
// Articles (news + knowledge)
// ---------------------------------------------------------------------------

export async function listArticles(options: {
  kind?: string;
  category?: string;
  search?: string;
  limit?: number;
  offset?: number;
  featuredOnly?: boolean;
}): Promise<ArticleRow[]> {
  const conditions: SQL[] = [eq(articles.status, "published")];
  if (options.kind) conditions.push(eq(articles.kind, options.kind));
  if (options.category) conditions.push(eq(articles.category, options.category));
  if (options.featuredOnly) conditions.push(eq(articles.featured, true));
  if (options.search) {
    const term = `%${options.search}%`;
    const clause = or(
      ilike(articles.title, term),
      ilike(articles.excerpt, term),
      ilike(articles.category, term),
      ilike(articles.tags, term)
    );
    if (clause) conditions.push(clause);
  }
  const limit = Math.min(Math.max(options.limit ?? 24, 1), 200);
  const offset = Math.max(options.offset ?? 0, 0);
  return withDb((db) =>
    db
      .select()
      .from(articles)
      .where(and(...conditions))
      .orderBy(desc(articles.featured), desc(articles.publishedAt))
      .limit(limit)
      .offset(offset)
  );
}

export async function getArticleBySlug(slug: string): Promise<ArticleRow | null> {
  const rows = await withDb((db) =>
    db.select().from(articles).where(eq(articles.slug, slug)).limit(1)
  );
  const article = rows[0] ?? null;
  return article && article.status === "published" ? article : null;
}

export async function relatedArticles(article: ArticleRow, limit = 4): Promise<ArticleRow[]> {
  const conditions: SQL[] = [eq(articles.status, "published")];
  const clauses: SQL[] = [];
  if (article.category) clauses.push(eq(articles.category, article.category));
  if (article.kind) clauses.push(eq(articles.kind, article.kind));
  if (clauses.length) conditions.push(or(...clauses));
  conditions.push(eq(articles.slug, article.slug) ? undefined : undefined);
  const rows = await withDb((db) =>
    db
      .select()
      .from(articles)
      .where(and(...conditions))
      .orderBy(desc(articles.publishedAt))
      .limit(limit + 1)
  );
  return rows.filter((row) => row.slug !== article.slug).slice(0, limit);
}

// ---------------------------------------------------------------------------
// AI tools
// ---------------------------------------------------------------------------

export async function listAiTools(options: {
  category?: string;
  pricingModel?: string;
  search?: string;
  limit?: number;
  offset?: number;
}): Promise<AiToolRow[]> {
  const conditions: SQL[] = [eq(aiTools.status, "published")];
  if (options.category) conditions.push(eq(aiTools.category, options.category));
  if (options.pricingModel) conditions.push(eq(aiTools.pricingModel, options.pricingModel));
  if (options.search) {
    const term = `%${options.search}%`;
    const clause = or(
      ilike(aiTools.name, term),
      ilike(aiTools.description, term),
      ilike(aiTools.organization, term),
      ilike(aiTools.tags, term)
    );
    if (clause) conditions.push(clause);
  }
  const limit = Math.min(Math.max(options.limit ?? 24, 1), 200);
  const offset = Math.max(options.offset ?? 0, 0);
  return withDb((db) =>
    db
      .select()
      .from(aiTools)
      .where(and(...conditions))
      .orderBy(desc(aiTools.featured), desc(aiTools.updatedAt))
      .limit(limit)
      .offset(offset)
  );
}

export async function getAiToolBySlug(slug: string): Promise<AiToolRow | null> {
  const rows = await withDb((db) =>
    db.select().from(aiTools).where(eq(aiTools.slug, slug)).limit(1)
  );
  const tool = rows[0] ?? null;
  return tool && tool.status === "published" ? tool : null;
}

// ---------------------------------------------------------------------------
// AI models
// ---------------------------------------------------------------------------

export async function listAiModels(options: {
  organization?: string;
  search?: string;
  openSource?: boolean;
  limit?: number;
  offset?: number;
}): Promise<AiModelRow[]> {
  const conditions: SQL[] = [eq(aiModels.status, "published")];
  if (options.organization) conditions.push(eq(aiModels.organization, options.organization));
  if (options.openSource !== undefined) conditions.push(eq(aiModels.openSource, options.openSource));
  if (options.search) {
    const term = `%${options.search}%`;
    const clause = or(
      ilike(aiModels.name, term),
      ilike(aiModels.description, term),
      ilike(aiModels.organization, term),
      ilike(aiModels.modalities, term)
    );
    if (clause) conditions.push(clause);
  }
  const limit = Math.min(Math.max(options.limit ?? 24, 1), 200);
  const offset = Math.max(options.offset ?? 0, 0);
  return withDb((db) =>
    db
      .select()
      .from(aiModels)
      .where(and(...conditions))
      .orderBy(desc(aiModels.featured), desc(aiModels.updatedAt))
      .limit(limit)
      .offset(offset)
  );
}

export async function getAiModelBySlug(slug: string): Promise<AiModelRow | null> {
  const rows = await withDb((db) =>
    db.select().from(aiModels).where(eq(aiModels.slug, slug)).limit(1)
  );
  const model = rows[0] ?? null;
  return model && model.status === "published" ? model : null;
}

export async function getModelVersions(modelId: number) {
  return withDb((db) =>
    db
      .select()
      .from(modelVersions)
      .where(eq(modelVersions.modelId, modelId))
      .orderBy(desc(modelVersions.releaseDate))
  );
}

// ---------------------------------------------------------------------------
// Rankings
// ---------------------------------------------------------------------------

export async function listRankings(): Promise<RankingRow[]> {
  return withDb((db) =>
    db.select().from(rankings).where(eq(rankings.status, "published")).orderBy(desc(rankings.updatedAt))
  );
}

export async function getRankingBySlug(slug: string): Promise<RankingRow | null> {
  const rows = await withDb((db) =>
    db.select().from(rankings).where(eq(rankings.slug, slug)).limit(1)
  );
  const ranking = rows[0] ?? null;
  return ranking && ranking.status === "published" ? ranking : null;
}
