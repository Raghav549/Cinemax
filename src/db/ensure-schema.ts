import { sql } from "drizzle-orm";
import { getDb } from "./index";

type ColumnSpec = {
  column: string;
  sqlType: string;
  legacy?: readonly string[];
};

const TABLES: Record<string, { createSql: string; columns: readonly ColumnSpec[] }> = {
  movies: {
    createSql: `
      CREATE TABLE IF NOT EXISTS "movies" (
        "id" serial PRIMARY KEY,
        "title" varchar(500) NOT NULL DEFAULT '',
        "description" text DEFAULT '',
        "year" integer DEFAULT 2024,
        "rating" varchar(10) DEFAULT '8.0',
        "duration" varchar(50) DEFAULT '2h 0m',
        "genre" varchar(500) DEFAULT '',
        "language" varchar(200) DEFAULT 'English',
        "type" varchar(50) DEFAULT 'Movie',
        "director" varchar(200) DEFAULT '',
        "cast" text DEFAULT '',
        "poster_url" text DEFAULT '',
        "backdrop_url" text DEFAULT '',
        "video_url" text DEFAULT '',
        "subtitle_url" text DEFAULT '',
        "subtitle_language" varchar(100) DEFAULT '',
        "rights_confirmed" boolean DEFAULT false,
        "catalog_status" varchar(64) DEFAULT 'verified_playable',
        "source_type" varchar(64) DEFAULT 'direct',
        "license_info" varchar(300) DEFAULT '',
        "source_attribution" varchar(500) DEFAULT '',
        "rating_source" varchar(100) DEFAULT '',
        "release_date" varchar(64) DEFAULT '',
        "trailer_url" text DEFAULT '',
        "verification_result" text DEFAULT '',
        "last_verified_at" timestamp,
        "category" varchar(500) DEFAULT 'trending',
        "featured" boolean DEFAULT false,
        "created_at" timestamp DEFAULT now()
      );
    `,
    columns: [
      { column: "title", sqlType: "varchar(500) NOT NULL DEFAULT ''" },
      { column: "description", sqlType: "text DEFAULT ''" },
      { column: "year", sqlType: "integer DEFAULT 2024" },
      { column: "rating", sqlType: "varchar(10) DEFAULT '8.0'" },
      { column: "duration", sqlType: "varchar(50) DEFAULT '2h 0m'" },
      { column: "genre", sqlType: "varchar(500) DEFAULT ''" },
      { column: "language", sqlType: "varchar(200) DEFAULT 'English'" },
      { column: "type", sqlType: "varchar(50) DEFAULT 'Movie'" },
      { column: "director", sqlType: "varchar(200) DEFAULT ''" },
      { column: "cast", sqlType: "text DEFAULT ''" },
      { column: "poster_url", sqlType: "text DEFAULT ''", legacy: ["posterUrl", "poster"] },
      { column: "backdrop_url", sqlType: "text DEFAULT ''", legacy: ["backdropUrl", "backdrop"] },
      { column: "video_url", sqlType: "text DEFAULT ''", legacy: ["videoUrl", "video"] },
      { column: "subtitle_url", sqlType: "text DEFAULT ''", legacy: ["subtitleUrl", "subtitles"] },
      { column: "subtitle_language", sqlType: "varchar(100) DEFAULT ''", legacy: ["subtitleLanguage"] },
      { column: "rights_confirmed", sqlType: "boolean DEFAULT false", legacy: ["rightsConfirmed"] },
      { column: "catalog_status", sqlType: "varchar(64) DEFAULT 'verified_playable'", legacy: ["catalogStatus", "status"] },
      { column: "source_type", sqlType: "varchar(64) DEFAULT 'direct'", legacy: ["sourceType"] },
      { column: "license_info", sqlType: "varchar(300) DEFAULT ''", legacy: ["licenseInfo", "license"] },
      { column: "source_attribution", sqlType: "varchar(500) DEFAULT ''", legacy: ["sourceAttribution", "attribution"] },
      { column: "rating_source", sqlType: "varchar(100) DEFAULT ''", legacy: ["ratingSource"] },
      { column: "release_date", sqlType: "varchar(64) DEFAULT ''", legacy: ["releaseDate"] },
      { column: "trailer_url", sqlType: "text DEFAULT ''", legacy: ["trailerUrl", "trailer"] },
      { column: "verification_result", sqlType: "text DEFAULT ''", legacy: ["verificationResult"] },
      { column: "last_verified_at", sqlType: "timestamp", legacy: ["lastVerifiedAt"] },
      { column: "category", sqlType: "varchar(500) DEFAULT 'trending'" },
      { column: "featured", sqlType: "boolean DEFAULT false" },
      { column: "created_at", sqlType: "timestamp DEFAULT now()", legacy: ["createdAt"] },
    ],
  },
  slides: {
    createSql: `
      CREATE TABLE IF NOT EXISTS "slides" (
        "id" serial PRIMARY KEY,
        "title" varchar(500) NOT NULL DEFAULT '',
        "subtitle" text DEFAULT '',
        "image_url" text DEFAULT '',
        "movie_id" integer REFERENCES "movies"("id") ON DELETE SET NULL,
        "sort_order" integer DEFAULT 0,
        "active" boolean DEFAULT true,
        "created_at" timestamp DEFAULT now()
      );
    `,
    columns: [
      { column: "title", sqlType: "varchar(500) NOT NULL DEFAULT ''" },
      { column: "subtitle", sqlType: "text DEFAULT ''" },
      { column: "image_url", sqlType: "text DEFAULT ''", legacy: ["imageUrl", "image"] },
      { column: "movie_id", sqlType: "integer", legacy: ["movieId"] },
      { column: "sort_order", sqlType: "integer DEFAULT 0", legacy: ["sortOrder", "order"] },
      { column: "active", sqlType: "boolean DEFAULT true" },
      { column: "created_at", sqlType: "timestamp DEFAULT now()", legacy: ["createdAt"] },
    ],
  },
  categories: {
    createSql: `
      CREATE TABLE IF NOT EXISTS "categories" (
        "id" serial PRIMARY KEY,
        "name" varchar(100) NOT NULL DEFAULT '',
        "slug" varchar(100) NOT NULL UNIQUE
      );
    `,
    columns: [
      { column: "name", sqlType: "varchar(100) NOT NULL DEFAULT ''" },
      { column: "slug", sqlType: "varchar(100) NOT NULL" },
    ],
  },
  watchlist: {
    createSql: `
      CREATE TABLE IF NOT EXISTS "watchlist" (
        "id" serial PRIMARY KEY,
        "session_id" varchar(200) NOT NULL,
        "movie_id" integer REFERENCES "movies"("id") ON DELETE CASCADE,
        "created_at" timestamp DEFAULT now()
      );
    `,
    columns: [
      { column: "session_id", sqlType: "varchar(200) NOT NULL DEFAULT ''", legacy: ["sessionId"] },
      { column: "movie_id", sqlType: "integer", legacy: ["movieId"] },
      { column: "created_at", sqlType: "timestamp DEFAULT now()", legacy: ["createdAt"] },
    ],
  },
  admins: {
    createSql: `
      CREATE TABLE IF NOT EXISTS "admins" (
        "id" serial PRIMARY KEY,
        "email" varchar(200) NOT NULL UNIQUE,
        "password_hash" text NOT NULL DEFAULT ''
      );
    `,
    columns: [
      { column: "email", sqlType: "varchar(200) NOT NULL" },
      { column: "password_hash", sqlType: "text NOT NULL DEFAULT ''", legacy: ["passwordHash", "password"] },
    ],
  },
  authors: {
    createSql: `
      CREATE TABLE IF NOT EXISTS "authors" (
        "id" serial PRIMARY KEY,
        "name" varchar(200) NOT NULL DEFAULT '',
        "slug" varchar(200) NOT NULL UNIQUE,
        "role" varchar(200) DEFAULT '',
        "bio" text DEFAULT '',
        "avatar_url" text DEFAULT '',
        "verified" boolean DEFAULT false,
        "created_at" timestamp DEFAULT now()
      );
    `,
    columns: [
      { column: "name", sqlType: "varchar(200) NOT NULL DEFAULT ''" },
      { column: "slug", sqlType: "varchar(200) NOT NULL" },
      { column: "role", sqlType: "varchar(200) DEFAULT ''" },
      { column: "bio", sqlType: "text DEFAULT ''" },
      { column: "avatar_url", sqlType: "text DEFAULT ''" },
      { column: "verified", sqlType: "boolean DEFAULT false" },
      { column: "created_at", sqlType: "timestamp DEFAULT now()" },
    ],
  },
  articles: {
    createSql: `
      CREATE TABLE IF NOT EXISTS "articles" (
        "id" serial PRIMARY KEY,
        "slug" varchar(300) NOT NULL UNIQUE,
        "title" varchar(500) NOT NULL DEFAULT '',
        "excerpt" text DEFAULT '',
        "body" text DEFAULT '',
        "kind" varchar(64) DEFAULT 'article',
        "category" varchar(200) DEFAULT '',
        "tags" text DEFAULT '',
        "author_id" integer REFERENCES "authors"("id") ON DELETE SET NULL,
        "author_name" varchar(200) DEFAULT 'CineMax Editorial',
        "cover_url" text DEFAULT '',
        "source_url" text DEFAULT '',
        "source_name" varchar(300) DEFAULT '',
        "attribution" text DEFAULT '',
        "license_info" varchar(300) DEFAULT '',
        "status" varchar(32) DEFAULT 'draft',
        "featured" boolean DEFAULT false,
        "reading_minutes" integer DEFAULT 3,
        "credibility_score" real DEFAULT 0,
        "content_hash" varchar(128) DEFAULT '',
        "canonical_url" text DEFAULT '',
        "published_at" timestamp,
        "updated_at" timestamp DEFAULT now(),
        "created_at" timestamp DEFAULT now()
      );
    `,
    columns: [
      { column: "slug", sqlType: "varchar(300) NOT NULL" },
      { column: "title", sqlType: "varchar(500) NOT NULL DEFAULT ''" },
      { column: "excerpt", sqlType: "text DEFAULT ''" },
      { column: "body", sqlType: "text DEFAULT ''" },
      { column: "kind", sqlType: "varchar(64) DEFAULT 'article'" },
      { column: "category", sqlType: "varchar(200) DEFAULT ''" },
      { column: "tags", sqlType: "text DEFAULT ''" },
      { column: "author_id", sqlType: "integer" },
      { column: "author_name", sqlType: "varchar(200) DEFAULT 'CineMax Editorial'" },
      { column: "cover_url", sqlType: "text DEFAULT ''" },
      { column: "source_url", sqlType: "text DEFAULT ''" },
      { column: "source_name", sqlType: "varchar(300) DEFAULT ''" },
      { column: "attribution", sqlType: "text DEFAULT ''" },
      { column: "license_info", sqlType: "varchar(300) DEFAULT ''" },
      { column: "status", sqlType: "varchar(32) DEFAULT 'draft'" },
      { column: "featured", sqlType: "boolean DEFAULT false" },
      { column: "reading_minutes", sqlType: "integer DEFAULT 3" },
      { column: "credibility_score", sqlType: "real DEFAULT 0" },
      { column: "content_hash", sqlType: "varchar(128) DEFAULT ''" },
      { column: "canonical_url", sqlType: "text DEFAULT ''" },
      { column: "published_at", sqlType: "timestamp" },
      { column: "updated_at", sqlType: "timestamp DEFAULT now()" },
      { column: "created_at", sqlType: "timestamp DEFAULT now()" },
    ],
  },
  ai_tools: {
    createSql: `
      CREATE TABLE IF NOT EXISTS "ai_tools" (
        "id" serial PRIMARY KEY,
        "slug" varchar(300) NOT NULL UNIQUE,
        "name" varchar(300) NOT NULL DEFAULT '',
        "organization" varchar(300) DEFAULT '',
        "description" text DEFAULT '',
        "long_description" text DEFAULT '',
        "category" varchar(200) DEFAULT '',
        "tags" text DEFAULT '',
        "pricing_model" varchar(64) DEFAULT 'unknown',
        "pricing_details" text DEFAULT '',
        "free_tier" boolean DEFAULT false,
        "open_source" boolean DEFAULT false,
        "offline" boolean DEFAULT false,
        "browser_based" boolean DEFAULT false,
        "api_available" boolean DEFAULT false,
        "website_url" text DEFAULT '',
        "docs_url" text DEFAULT '',
        "github_url" text DEFAULT '',
        "logo_url" text DEFAULT '',
        "image_url" text DEFAULT '',
        "rating" real,
        "rating_source" varchar(200) DEFAULT '',
        "advantages" text DEFAULT '',
        "limitations" text DEFAULT '',
        "use_cases" text DEFAULT '',
        "alternatives" text DEFAULT '',
        "status" varchar(32) DEFAULT 'draft',
        "featured" boolean DEFAULT false,
        "launch_date" varchar(64) DEFAULT '',
        "last_verified_at" timestamp,
        "created_at" timestamp DEFAULT now(),
        "updated_at" timestamp DEFAULT now()
      );
    `,
    columns: [
      { column: "slug", sqlType: "varchar(300) NOT NULL" },
      { column: "name", sqlType: "varchar(300) NOT NULL DEFAULT ''" },
      { column: "organization", sqlType: "varchar(300) DEFAULT ''" },
      { column: "description", sqlType: "text DEFAULT ''" },
      { column: "long_description", sqlType: "text DEFAULT ''" },
      { column: "category", sqlType: "varchar(200) DEFAULT ''" },
      { column: "tags", sqlType: "text DEFAULT ''" },
      { column: "pricing_model", sqlType: "varchar(64) DEFAULT 'unknown'" },
      { column: "pricing_details", sqlType: "text DEFAULT ''" },
      { column: "free_tier", sqlType: "boolean DEFAULT false" },
      { column: "open_source", sqlType: "boolean DEFAULT false" },
      { column: "offline", sqlType: "boolean DEFAULT false" },
      { column: "browser_based", sqlType: "boolean DEFAULT false" },
      { column: "api_available", sqlType: "boolean DEFAULT false" },
      { column: "website_url", sqlType: "text DEFAULT ''" },
      { column: "docs_url", sqlType: "text DEFAULT ''" },
      { column: "github_url", sqlType: "text DEFAULT ''" },
      { column: "logo_url", sqlType: "text DEFAULT ''" },
      { column: "image_url", sqlType: "text DEFAULT ''" },
      { column: "rating", sqlType: "real" },
      { column: "rating_source", sqlType: "varchar(200) DEFAULT ''" },
      { column: "advantages", sqlType: "text DEFAULT ''" },
      { column: "limitations", sqlType: "text DEFAULT ''" },
      { column: "use_cases", sqlType: "text DEFAULT ''" },
      { column: "alternatives", sqlType: "text DEFAULT ''" },
      { column: "status", sqlType: "varchar(32) DEFAULT 'draft'" },
      { column: "featured", sqlType: "boolean DEFAULT false" },
      { column: "launch_date", sqlType: "varchar(64) DEFAULT ''" },
      { column: "last_verified_at", sqlType: "timestamp" },
      { column: "created_at", sqlType: "timestamp DEFAULT now()" },
      { column: "updated_at", sqlType: "timestamp DEFAULT now()" },
    ],
  },
  ai_models: {
    createSql: `
      CREATE TABLE IF NOT EXISTS "ai_models" (
        "id" serial PRIMARY KEY,
        "slug" varchar(300) NOT NULL UNIQUE,
        "name" varchar(300) NOT NULL DEFAULT '',
        "organization" varchar(300) DEFAULT '',
        "description" text DEFAULT '',
        "long_description" text DEFAULT '',
        "architecture" text DEFAULT '',
        "modalities" text DEFAULT '',
        "context_window" varchar(100) DEFAULT '',
        "parameters" varchar(100) DEFAULT '',
        "parameter_count" real,
        "quantization" text DEFAULT '',
        "supported_languages" text DEFAULT '',
        "reasoning" boolean DEFAULT false,
        "coding" boolean DEFAULT false,
        "image_generation" boolean DEFAULT false,
        "video_generation" boolean DEFAULT false,
        "audio_capabilities" text DEFAULT '',
        "benchmarks" jsonb DEFAULT '[]',
        "pricing_details" text DEFAULT '',
        "free_availability" text DEFAULT '',
        "usage_limitations" text DEFAULT '',
        "api_available" boolean DEFAULT false,
        "open_source" boolean DEFAULT false,
        "license" varchar(200) DEFAULT '',
        "hardware_requirements" text DEFAULT '',
        "installation" text DEFAULT '',
        "use_cases" text DEFAULT '',
        "advantages" text DEFAULT '',
        "limitations" text DEFAULT '',
        "alternatives" text DEFAULT '',
        "website_url" text DEFAULT '',
        "docs_url" text DEFAULT '',
        "github_url" text DEFAULT '',
        "paper_url" text DEFAULT '',
        "model_card_url" text DEFAULT '',
        "logo_url" text DEFAULT '',
        "image_url" text DEFAULT '',
        "latest_version" varchar(100) DEFAULT '',
        "launch_date" varchar(64) DEFAULT '',
        "rating" real,
        "rating_source" varchar(200) DEFAULT '',
        "status" varchar(32) DEFAULT 'draft',
        "featured" boolean DEFAULT false,
        "last_verified_at" timestamp,
        "created_at" timestamp DEFAULT now(),
        "updated_at" timestamp DEFAULT now()
      );
    `,
    columns: [
      { column: "slug", sqlType: "varchar(300) NOT NULL" },
      { column: "name", sqlType: "varchar(300) NOT NULL DEFAULT ''" },
      { column: "organization", sqlType: "varchar(300) DEFAULT ''" },
      { column: "description", sqlType: "text DEFAULT ''" },
      { column: "long_description", sqlType: "text DEFAULT ''" },
      { column: "architecture", sqlType: "text DEFAULT ''" },
      { column: "modalities", sqlType: "text DEFAULT ''" },
      { column: "context_window", sqlType: "varchar(100) DEFAULT ''" },
      { column: "parameters", sqlType: "varchar(100) DEFAULT ''" },
      { column: "parameter_count", sqlType: "real" },
      { column: "quantization", sqlType: "text DEFAULT ''" },
      { column: "supported_languages", sqlType: "text DEFAULT ''" },
      { column: "reasoning", sqlType: "boolean DEFAULT false" },
      { column: "coding", sqlType: "boolean DEFAULT false" },
      { column: "image_generation", sqlType: "boolean DEFAULT false" },
      { column: "video_generation", sqlType: "boolean DEFAULT false" },
      { column: "audio_capabilities", sqlType: "text DEFAULT ''" },
      { column: "benchmarks", sqlType: "jsonb DEFAULT '[]'" },
      { column: "pricing_details", sqlType: "text DEFAULT ''" },
      { column: "free_availability", sqlType: "text DEFAULT ''" },
      { column: "usage_limitations", sqlType: "text DEFAULT ''" },
      { column: "api_available", sqlType: "boolean DEFAULT false" },
      { column: "open_source", sqlType: "boolean DEFAULT false" },
      { column: "license", sqlType: "varchar(200) DEFAULT ''" },
      { column: "hardware_requirements", sqlType: "text DEFAULT ''" },
      { column: "installation", sqlType: "text DEFAULT ''" },
      { column: "use_cases", sqlType: "text DEFAULT ''" },
      { column: "advantages", sqlType: "text DEFAULT ''" },
      { column: "limitations", sqlType: "text DEFAULT ''" },
      { column: "alternatives", sqlType: "text DEFAULT ''" },
      { column: "website_url", sqlType: "text DEFAULT ''" },
      { column: "docs_url", sqlType: "text DEFAULT ''" },
      { column: "github_url", sqlType: "text DEFAULT ''" },
      { column: "paper_url", sqlType: "text DEFAULT ''" },
      { column: "model_card_url", sqlType: "text DEFAULT ''" },
      { column: "logo_url", sqlType: "text DEFAULT ''" },
      { column: "image_url", sqlType: "text DEFAULT ''" },
      { column: "latest_version", sqlType: "varchar(100) DEFAULT ''" },
      { column: "launch_date", sqlType: "varchar(64) DEFAULT ''" },
      { column: "rating", sqlType: "real" },
      { column: "rating_source", sqlType: "varchar(200) DEFAULT ''" },
      { column: "status", sqlType: "varchar(32) DEFAULT 'draft'" },
      { column: "featured", sqlType: "boolean DEFAULT false" },
      { column: "last_verified_at", sqlType: "timestamp" },
      { column: "created_at", sqlType: "timestamp DEFAULT now()" },
      { column: "updated_at", sqlType: "timestamp DEFAULT now()" },
    ],
  },
  model_versions: {
    createSql: `
      CREATE TABLE IF NOT EXISTS "model_versions" (
        "id" serial PRIMARY KEY,
        "model_id" integer NOT NULL REFERENCES "ai_models"("id") ON DELETE CASCADE,
        "version" varchar(100) NOT NULL DEFAULT '',
        "release_date" varchar(64) DEFAULT '',
        "notes" text DEFAULT '',
        "created_at" timestamp DEFAULT now()
      );
    `,
    columns: [
      { column: "model_id", sqlType: "integer NOT NULL" },
      { column: "version", sqlType: "varchar(100) NOT NULL DEFAULT ''" },
      { column: "release_date", sqlType: "varchar(64) DEFAULT ''" },
      { column: "notes", sqlType: "text DEFAULT ''" },
      { column: "created_at", sqlType: "timestamp DEFAULT now()" },
    ],
  },
  rankings: {
    createSql: `
      CREATE TABLE IF NOT EXISTS "rankings" (
        "id" serial PRIMARY KEY,
        "slug" varchar(300) NOT NULL UNIQUE,
        "title" varchar(500) NOT NULL DEFAULT '',
        "description" text DEFAULT '',
        "methodology" text DEFAULT '',
        "kind" varchar(64) DEFAULT 'top10',
        "items" jsonb DEFAULT '[]',
        "status" varchar(32) DEFAULT 'published',
        "updated_at" timestamp DEFAULT now(),
        "created_at" timestamp DEFAULT now()
      );
    `,
    columns: [
      { column: "slug", sqlType: "varchar(300) NOT NULL" },
      { column: "title", sqlType: "varchar(500) NOT NULL DEFAULT ''" },
      { column: "description", sqlType: "text DEFAULT ''" },
      { column: "methodology", sqlType: "text DEFAULT ''" },
      { column: "kind", sqlType: "varchar(64) DEFAULT 'top10'" },
      { column: "items", sqlType: "jsonb DEFAULT '[]'" },
      { column: "status", sqlType: "varchar(32) DEFAULT 'published'" },
      { column: "updated_at", sqlType: "timestamp DEFAULT now()" },
      { column: "created_at", sqlType: "timestamp DEFAULT now()" },
    ],
  },
  crawl_sources: {
    createSql: `
      CREATE TABLE IF NOT EXISTS "crawl_sources" (
        "id" serial PRIMARY KEY,
        "name" varchar(300) NOT NULL DEFAULT '',
        "kind" varchar(64) NOT NULL DEFAULT 'rss',
        "url" text NOT NULL DEFAULT '',
        "category" varchar(200) DEFAULT '',
        "enabled" boolean DEFAULT true,
        "etag" varchar(500) DEFAULT '',
        "last_modified" varchar(200) DEFAULT '',
        "last_checked_at" timestamp,
        "last_success_at" timestamp,
        "consecutive_failures" integer DEFAULT 0,
        "health" varchar(32) DEFAULT 'unknown',
        "created_at" timestamp DEFAULT now()
      );
    `,
    columns: [
      { column: "name", sqlType: "varchar(300) NOT NULL DEFAULT ''" },
      { column: "kind", sqlType: "varchar(64) NOT NULL DEFAULT 'rss'" },
      { column: "url", sqlType: "text NOT NULL DEFAULT ''" },
      { column: "category", sqlType: "varchar(200) DEFAULT ''" },
      { column: "enabled", sqlType: "boolean DEFAULT true" },
      { column: "etag", sqlType: "varchar(500) DEFAULT ''" },
      { column: "last_modified", sqlType: "varchar(200) DEFAULT ''" },
      { column: "last_checked_at", sqlType: "timestamp" },
      { column: "last_success_at", sqlType: "timestamp" },
      { column: "consecutive_failures", sqlType: "integer DEFAULT 0" },
      { column: "health", sqlType: "varchar(32) DEFAULT 'unknown'" },
      { column: "created_at", sqlType: "timestamp DEFAULT now()" },
    ],
  },
  crawl_jobs: {
    createSql: `
      CREATE TABLE IF NOT EXISTS "crawl_jobs" (
        "id" serial PRIMARY KEY,
        "source_id" integer REFERENCES "crawl_sources"("id") ON DELETE SET NULL,
        "kind" varchar(64) DEFAULT 'rss',
        "url" text DEFAULT '',
        "status" varchar(32) DEFAULT 'queued',
        "attempts" integer DEFAULT 0,
        "max_attempts" integer DEFAULT 3,
        "next_run_at" timestamp DEFAULT now(),
        "last_error" text DEFAULT '',
        "items_found" integer DEFAULT 0,
        "items_published" integer DEFAULT 0,
        "items_queued" integer DEFAULT 0,
        "checkpoint" text DEFAULT '',
        "started_at" timestamp,
        "finished_at" timestamp,
        "created_at" timestamp DEFAULT now()
      );
    `,
    columns: [
      { column: "source_id", sqlType: "integer" },
      { column: "kind", sqlType: "varchar(64) DEFAULT 'rss'" },
      { column: "url", sqlType: "text DEFAULT ''" },
      { column: "status", sqlType: "varchar(32) DEFAULT 'queued'" },
      { column: "attempts", sqlType: "integer DEFAULT 0" },
      { column: "max_attempts", sqlType: "integer DEFAULT 3" },
      { column: "next_run_at", sqlType: "timestamp DEFAULT now()" },
      { column: "last_error", sqlType: "text DEFAULT ''" },
      { column: "items_found", sqlType: "integer DEFAULT 0" },
      { column: "items_published", sqlType: "integer DEFAULT 0" },
      { column: "items_queued", sqlType: "integer DEFAULT 0" },
      { column: "checkpoint", sqlType: "text DEFAULT ''" },
      { column: "started_at", sqlType: "timestamp" },
      { column: "finished_at", sqlType: "timestamp" },
      { column: "created_at", sqlType: "timestamp DEFAULT now()" },
    ],
  },
  ad_settings: {
    createSql: `
      CREATE TABLE IF NOT EXISTS "ad_settings" (
        "id" serial PRIMARY KEY,
        "enabled" boolean DEFAULT true,
        "direct_link_url" text DEFAULT 'https://uplcm.com/4/12508332',
        "popup_title" varchar(300) DEFAULT 'Sponsored',
        "popup_message" text DEFAULT '',
        "popup_cta_label" varchar(100) DEFAULT 'Visit sponsor',
        "max_per_session" integer DEFAULT 2,
        "cooldown_minutes" integer DEFAULT 30,
        "show_on_mobile" boolean DEFAULT true,
        "show_on_desktop" boolean DEFAULT true,
        "delay_seconds" integer DEFAULT 8,
        "updated_at" timestamp DEFAULT now()
      );
    `,
    columns: [
      { column: "enabled", sqlType: "boolean DEFAULT true" },
      { column: "direct_link_url", sqlType: "text DEFAULT 'https://uplcm.com/4/12508332'" },
      { column: "popup_title", sqlType: "varchar(300) DEFAULT 'Sponsored'" },
      { column: "popup_message", sqlType: "text DEFAULT ''" },
      { column: "popup_cta_label", sqlType: "varchar(100) DEFAULT 'Visit sponsor'" },
      { column: "max_per_session", sqlType: "integer DEFAULT 2" },
      { column: "cooldown_minutes", sqlType: "integer DEFAULT 30" },
      { column: "show_on_mobile", sqlType: "boolean DEFAULT true" },
      { column: "show_on_desktop", sqlType: "boolean DEFAULT true" },
      { column: "delay_seconds", sqlType: "integer DEFAULT 8" },
      { column: "updated_at", sqlType: "timestamp DEFAULT now()" },
    ],
  },
  ad_events: {
    createSql: `
      CREATE TABLE IF NOT EXISTS "ad_events" (
        "id" serial PRIMARY KEY,
        "event" varchar(32) NOT NULL DEFAULT '',
        "placement" varchar(64) DEFAULT 'popup',
        "session_id" varchar(200) DEFAULT '',
        "user_agent" varchar(500) DEFAULT '',
        "created_at" timestamp DEFAULT now()
      );
    `,
    columns: [
      { column: "event", sqlType: "varchar(32) NOT NULL DEFAULT ''" },
      { column: "placement", sqlType: "varchar(64) DEFAULT 'popup'" },
      { column: "session_id", sqlType: "varchar(200) DEFAULT ''" },
      { column: "user_agent", sqlType: "varchar(500) DEFAULT ''" },
      { column: "created_at", sqlType: "timestamp DEFAULT now()" },
    ],
  },
  index_reports: {
    createSql: `
      CREATE TABLE IF NOT EXISTS "index_reports" (
        "id" serial PRIMARY KEY,
        "kind" varchar(64) NOT NULL DEFAULT '',
        "url" text DEFAULT '',
        "status" varchar(64) DEFAULT '',
        "detail" text DEFAULT '',
        "created_at" timestamp DEFAULT now()
      );
    `,
    columns: [
      { column: "kind", sqlType: "varchar(64) NOT NULL DEFAULT ''" },
      { column: "url", sqlType: "text DEFAULT ''" },
      { column: "status", sqlType: "varchar(64) DEFAULT ''" },
      { column: "detail", sqlType: "text DEFAULT ''" },
      { column: "created_at", sqlType: "timestamp DEFAULT now()" },
    ],
  },
  editorial_revisions: {
    createSql: `
      CREATE TABLE IF NOT EXISTS "editorial_revisions" (
        "id" serial PRIMARY KEY,
        "article_id" integer REFERENCES "articles"("id") ON DELETE CASCADE,
        "summary" text DEFAULT '',
        "created_at" timestamp DEFAULT now()
      );
    `,
    columns: [
      { column: "article_id", sqlType: "integer" },
      { column: "summary", sqlType: "text DEFAULT ''" },
      { column: "created_at", sqlType: "timestamp DEFAULT now()" },
    ],
  },
};

export type SchemaReport = {
  ok: boolean;
  error: string | null;
  tables: Record<string, { created: boolean; added: string[]; renamed: string[]; backfilled: string[]; columns: string[] }>;
};

let ensuredPromise: Promise<SchemaReport> | null = null;
let latestReport: SchemaReport | null = null;

export function getSchemaReport(): SchemaReport | null {
  return latestReport;
}

async function inspectColumns(table: string): Promise<Set<string>> {
  const db = getDb();
  const res = await db.execute(
    sql`SELECT column_name FROM information_schema.columns WHERE table_schema = current_schema() AND table_name = ${table}`
  );
  const rows = (res as unknown as { rows?: Array<{ column_name: string }> }).rows ?? [];
  return new Set(rows.map((r) => r.column_name));
}

async function reconcileTable(
  table: string,
  spec: { createSql: string; columns: readonly ColumnSpec[] }
): Promise<SchemaReport["tables"][string]> {
  const db = getDb();
  let existing = await inspectColumns(table);
  const created = existing.size === 0;

  if (created) {
    await db.execute(sql.raw(spec.createSql));
    existing = await inspectColumns(table);
  }

  const added: string[] = [];
  const renamed: string[] = [];
  const backfilled: string[] = [];

  for (const col of spec.columns) {
    const legacyPresent = (col.legacy ?? []).find((name) => existing.has(name));

    if (!existing.has(col.column) && legacyPresent) {
      await db.execute(sql.raw(`ALTER TABLE "${table}" RENAME COLUMN "${legacyPresent}" TO "${col.column}"`));
      existing.delete(legacyPresent);
      existing.add(col.column);
      renamed.push(`${legacyPresent}->${col.column}`);
    } else if (!existing.has(col.column)) {
      await db.execute(sql.raw(`ALTER TABLE "${table}" ADD COLUMN IF NOT EXISTS "${col.column}" ${col.sqlType}`));
      existing.add(col.column);
      added.push(col.column);
    } else if (legacyPresent) {
      await db.execute(
        sql.raw(
          `UPDATE "${table}" SET "${col.column}" = "${legacyPresent}" WHERE "${col.column}" IS NULL AND "${legacyPresent}" IS NOT NULL`
        )
      );
      backfilled.push(`${legacyPresent}->${col.column}`);
    }
  }

  if (table === "movies") {
    try {
      await db.execute(sql.raw(`ALTER TABLE "movies" ALTER COLUMN "category" TYPE varchar(500)`));
    } catch {
      // Safe no-op if already widened or incompatible
    }
  }

  return { created, added, renamed, backfilled, columns: [...existing].sort() };
}

async function ensureIndexes() {
  const db = getDb();
  const statements = [
    `CREATE INDEX IF NOT EXISTS "idx_movies_catalog_status" ON "movies" ("catalog_status")`,
    `CREATE INDEX IF NOT EXISTS "idx_movies_category" ON "movies" ("category")`,
    `CREATE INDEX IF NOT EXISTS "idx_movies_featured" ON "movies" ("featured")`,
    `CREATE INDEX IF NOT EXISTS "idx_movies_year" ON "movies" ("year")`,
    `CREATE INDEX IF NOT EXISTS "idx_movies_type" ON "movies" ("type")`,
    `CREATE INDEX IF NOT EXISTS "idx_movies_language" ON "movies" ("language")`,
    `CREATE INDEX IF NOT EXISTS "idx_watchlist_session_movie" ON "watchlist" ("session_id", "movie_id")`,
    `CREATE INDEX IF NOT EXISTS "idx_slides_active_sort" ON "slides" ("active", "sort_order")`,
    // Latest-first hero ordering (db/slide-order.ts).
    `CREATE INDEX IF NOT EXISTS "idx_slides_created_latest" ON "slides" ("created_at" DESC NULLS LAST, "sort_order", "id" DESC)`,
    // Multipurpose platform tables.
    `CREATE UNIQUE INDEX IF NOT EXISTS "idx_articles_content_hash" ON "articles" ("content_hash") WHERE "content_hash" <> ''`,
    `CREATE INDEX IF NOT EXISTS "idx_articles_status_kind" ON "articles" ("status", "kind")`,
    `CREATE INDEX IF NOT EXISTS "idx_articles_published" ON "articles" ("published_at")`,
    `CREATE INDEX IF NOT EXISTS "idx_ai_tools_status" ON "ai_tools" ("status")`,
    `CREATE INDEX IF NOT EXISTS "idx_ai_tools_pricing" ON "ai_tools" ("pricing_model")`,
    `CREATE INDEX IF NOT EXISTS "idx_ai_models_status" ON "ai_models" ("status")`,
    `CREATE INDEX IF NOT EXISTS "idx_ai_models_org" ON "ai_models" ("organization")`,
    `CREATE INDEX IF NOT EXISTS "idx_model_versions_model" ON "model_versions" ("model_id")`,
    `CREATE INDEX IF NOT EXISTS "idx_rankings_status" ON "rankings" ("status")`,
    `CREATE UNIQUE INDEX IF NOT EXISTS "idx_crawl_sources_url" ON "crawl_sources" ("url")`,
    `CREATE INDEX IF NOT EXISTS "idx_crawl_jobs_status_next" ON "crawl_jobs" ("status", "next_run_at")`,
    `CREATE INDEX IF NOT EXISTS "idx_crawl_jobs_source" ON "crawl_jobs" ("source_id")`,
    `CREATE INDEX IF NOT EXISTS "idx_ad_events_event_created" ON "ad_events" ("event", "created_at")`,
    `CREATE INDEX IF NOT EXISTS "idx_index_reports_kind_created" ON "index_reports" ("kind", "created_at")`,
    `CREATE INDEX IF NOT EXISTS "idx_editorial_revisions_article" ON "editorial_revisions" ("article_id")`,
  ];
  for (const stmt of statements) {
    try {
      await db.execute(sql.raw(stmt));
    } catch {
      // Index creation is non-fatal
    }
  }
}

export function ensureSchema(force = false): Promise<SchemaReport> {
  if (!ensuredPromise || force) {
    ensuredPromise = (async () => {
      const tables: SchemaReport["tables"] = {};
      for (const [name, spec] of Object.entries(TABLES)) {
        tables[name] = await reconcileTable(name, spec);
      }
      await ensureIndexes();
      const report: SchemaReport = { ok: true, error: null, tables };
      latestReport = report;
      return report;
    })().catch((error) => {
      ensuredPromise = null;
      latestReport = {
        ok: false,
        error: error instanceof Error ? error.message : String(error),
        tables: {},
      };
      throw error;
    });
  }
  return ensuredPromise;
}
