import { pgTable, serial, text, integer, timestamp, boolean, varchar, jsonb, real, uniqueIndex, index } from "drizzle-orm/pg-core";

export const movies = pgTable("movies", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 500 }).notNull(),
  description: text("description").default(""),
  year: integer("year").default(2024),
  rating: varchar("rating", { length: 10 }).default("8.0"),
  duration: varchar("duration", { length: 50 }).default("2h 0m"),
  genre: varchar("genre", { length: 500 }).default(""),
  language: varchar("language", { length: 200 }).default("English"),
  type: varchar("type", { length: 50 }).default("Movie"),
  director: varchar("director", { length: 200 }).default(""),
  cast: text("cast").default(""),
  posterUrl: text("poster_url").default(""),
  backdropUrl: text("backdrop_url").default(""),
  videoUrl: text("video_url").default(""),
  subtitleUrl: text("subtitle_url").default(""),
  subtitleLanguage: varchar("subtitle_language", { length: 100 }).default(""),
  rightsConfirmed: boolean("rights_confirmed").default(false),
  catalogStatus: varchar("catalog_status", { length: 64 }).default("verified_playable"),
  sourceType: varchar("source_type", { length: 64 }).default("direct"),
  licenseInfo: varchar("license_info", { length: 300 }).default(""),
  sourceAttribution: varchar("source_attribution", { length: 500 }).default(""),
  ratingSource: varchar("rating_source", { length: 100 }).default(""),
  releaseDate: varchar("release_date", { length: 64 }).default(""),
  trailerUrl: text("trailer_url").default(""),
  verificationResult: text("verification_result").default(""),
  lastVerifiedAt: timestamp("last_verified_at"),
  category: varchar("category", { length: 500 }).default("trending"),
  featured: boolean("featured").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const slides = pgTable("slides", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 500 }).notNull(),
  subtitle: text("subtitle").default(""),
  imageUrl: text("image_url").default(""),
  movieId: integer("movie_id").references(() => movies.id, { onDelete: "set null" }),
  sortOrder: integer("sort_order").default(0),
  active: boolean("active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
});

export const watchlist = pgTable("watchlist", {
  id: serial("id").primaryKey(),
  sessionId: varchar("session_id", { length: 200 }).notNull(),
  movieId: integer("movie_id").references(() => movies.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const admins = pgTable("admins", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 200 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
});

// ---------------------------------------------------------------------------
// Multipurpose platform tables (news, knowledge, AI directory, rankings,
// crawler, advertising, SEO health). All are created idempotently by
// ensure-schema.ts so existing production data is never disturbed.
// ---------------------------------------------------------------------------

/** Editorial authors for news / articles / reviews. */
export const authors = pgTable("authors", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  slug: varchar("slug", { length: 200 }).notNull().unique(),
  role: varchar("role", { length: 200 }).default(""),
  bio: text("bio").default(""),
  avatarUrl: text("avatar_url").default(""),
  verified: boolean("verified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

/**
 * Unified editorial content: entertainment news, technology news, AI news,
 * educational articles, knowledge-library entries, tutorials, reviews and
 * wiki-style pages. `kind` distinguishes the section; `status` drives the
 * review workflow (draft → pending_review → published → archived).
 */
export const articles = pgTable(
  "articles",
  {
    id: serial("id").primaryKey(),
    slug: varchar("slug", { length: 300 }).notNull().unique(),
    title: varchar("title", { length: 500 }).notNull(),
    excerpt: text("excerpt").default(""),
    body: text("body").default(""),
    kind: varchar("kind", { length: 64 }).default("article"),
    category: varchar("category", { length: 200 }).default(""),
    tags: text("tags").default(""),
    authorId: integer("author_id").references(() => authors.id, { onDelete: "set null" }),
    authorName: varchar("author_name", { length: 200 }).default("CineMax Editorial"),
    coverUrl: text("cover_url").default(""),
    sourceUrl: text("source_url").default(""),
    sourceName: varchar("source_name", { length: 300 }).default(""),
    attribution: text("attribution").default(""),
    licenseInfo: varchar("license_info", { length: 300 }).default(""),
    status: varchar("status", { length: 32 }).default("draft"),
    featured: boolean("featured").default(false),
    readingMinutes: integer("reading_minutes").default(3),
    credibilityScore: real("credibility_score").default(0),
    contentHash: varchar("content_hash", { length: 128 }).default(""),
    canonicalUrl: text("canonical_url").default(""),
    publishedAt: timestamp("published_at"),
    updatedAt: timestamp("updated_at").defaultNow(),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    uniqueIndex("idx_articles_content_hash").on(table.contentHash),
    index("idx_articles_status_kind").on(table.status, table.kind),
    index("idx_articles_published").on(table.publishedAt),
  ]
);

/** AI tools directory entries (applications, agents, developer tools). */
export const aiTools = pgTable(
  "ai_tools",
  {
    id: serial("id").primaryKey(),
    slug: varchar("slug", { length: 300 }).notNull().unique(),
    name: varchar("name", { length: 300 }).notNull(),
    organization: varchar("organization", { length: 300 }).default(""),
    description: text("description").default(""),
    longDescription: text("long_description").default(""),
    category: varchar("category", { length: 200 }).default(""),
    tags: text("tags").default(""),
    pricingModel: varchar("pricing_model", { length: 64 }).default("unknown"),
    pricingDetails: text("pricing_details").default(""),
    freeTier: boolean("free_tier").default(false),
    openSource: boolean("open_source").default(false),
    offline: boolean("offline").default(false),
    browserBased: boolean("browser_based").default(false),
    apiAvailable: boolean("api_available").default(false),
    websiteUrl: text("website_url").default(""),
    docsUrl: text("docs_url").default(""),
    githubUrl: text("github_url").default(""),
    logoUrl: text("logo_url").default(""),
    imageUrl: text("image_url").default(""),
    rating: real("rating"),
    ratingSource: varchar("rating_source", { length: 200 }).default(""),
    advantages: text("advantages").default(""),
    limitations: text("limitations").default(""),
    useCases: text("use_cases").default(""),
    alternatives: text("alternatives").default(""),
    status: varchar("status", { length: 32 }).default("draft"),
    featured: boolean("featured").default(false),
    launchDate: varchar("launch_date", { length: 64 }).default(""),
    lastVerifiedAt: timestamp("last_verified_at"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("idx_ai_tools_status").on(table.status),
    index("idx_ai_tools_pricing").on(table.pricingModel),
  ]
);

/** AI models directory entries (LLMs, image/video/audio models, agents). */
export const aiModels = pgTable(
  "ai_models",
  {
    id: serial("id").primaryKey(),
    slug: varchar("slug", { length: 300 }).notNull().unique(),
    name: varchar("name", { length: 300 }).notNull(),
    organization: varchar("organization", { length: 300 }).default(""),
    description: text("description").default(""),
    longDescription: text("long_description").default(""),
    architecture: text("architecture").default(""),
    modalities: text("modalities").default(""),
    contextWindow: varchar("context_window", { length: 100 }).default(""),
    parameters: varchar("parameters", { length: 100 }).default(""),
    parameterCount: real("parameter_count"),
    quantization: text("quantization").default(""),
    supportedLanguages: text("supported_languages").default(""),
    reasoning: boolean("reasoning").default(false),
    coding: boolean("coding").default(false),
    imageGeneration: boolean("image_generation").default(false),
    videoGeneration: boolean("video_generation").default(false),
    audioCapabilities: text("audio_capabilities").default(""),
    benchmarks: jsonb("benchmarks").default([]),
    pricingDetails: text("pricing_details").default(""),
    freeAvailability: text("free_availability").default(""),
    usageLimitations: text("usage_limitations").default(""),
    apiAvailable: boolean("api_available").default(false),
    openSource: boolean("open_source").default(false),
    license: varchar("license", { length: 200 }).default(""),
    hardwareRequirements: text("hardware_requirements").default(""),
    installation: text("installation").default(""),
    useCases: text("use_cases").default(""),
    advantages: text("advantages").default(""),
    limitations: text("limitations").default(""),
    alternatives: text("alternatives").default(""),
    websiteUrl: text("website_url").default(""),
    docsUrl: text("docs_url").default(""),
    githubUrl: text("github_url").default(""),
    paperUrl: text("paper_url").default(""),
    modelCardUrl: text("model_card_url").default(""),
    logoUrl: text("logo_url").default(""),
    imageUrl: text("image_url").default(""),
    latestVersion: varchar("latest_version", { length: 100 }).default(""),
    launchDate: varchar("launch_date", { length: 64 }).default(""),
    rating: real("rating"),
    ratingSource: varchar("rating_source", { length: 200 }).default(""),
    status: varchar("status", { length: 32 }).default("draft"),
    featured: boolean("featured").default(false),
    lastVerifiedAt: timestamp("last_verified_at"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [
    index("idx_ai_models_status").on(table.status),
    index("idx_ai_models_org").on(table.organization),
  ]
);

/** Version history for AI models (release timeline). */
export const modelVersions = pgTable(
  "model_versions",
  {
    id: serial("id").primaryKey(),
    modelId: integer("model_id")
      .notNull()
      .references(() => aiModels.id, { onDelete: "cascade" }),
    version: varchar("version", { length: 100 }).notNull(),
    releaseDate: varchar("release_date", { length: 64 }).default(""),
    notes: text("notes").default(""),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [index("idx_model_versions_model").on(table.modelId)]
);

/** Dynamically maintained ranking pages (Top 10 lists, best-of, trending). */
export const rankings = pgTable(
  "rankings",
  {
    id: serial("id").primaryKey(),
    slug: varchar("slug", { length: 300 }).notNull().unique(),
    title: varchar("title", { length: 500 }).notNull(),
    description: text("description").default(""),
    methodology: text("methodology").default(""),
    kind: varchar("kind", { length: 64 }).default("top10"),
    items: jsonb("items").default([]),
    status: varchar("status", { length: 32 }).default("published"),
    updatedAt: timestamp("updated_at").defaultNow(),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [index("idx_rankings_status").on(table.status)]
);

/** Configured discovery sources for the autonomous ingestion engine. */
export const crawlSources = pgTable(
  "crawl_sources",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 300 }).notNull(),
    kind: varchar("kind", { length: 64 }).notNull(),
    url: text("url").notNull(),
    category: varchar("category", { length: 200 }).default(""),
    enabled: boolean("enabled").default(true),
    etag: varchar("etag", { length: 500 }).default(""),
    lastModified: varchar("last_modified", { length: 200 }).default(""),
    lastCheckedAt: timestamp("last_checked_at"),
    lastSuccessAt: timestamp("last_success_at"),
    consecutiveFailures: integer("consecutive_failures").default(0),
    health: varchar("health", { length: 32 }).default("unknown"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [uniqueIndex("idx_crawl_sources_url").on(table.url)]
);

/** Persistent crawl job queue with checkpoints and retry state. */
export const crawlJobs = pgTable(
  "crawl_jobs",
  {
    id: serial("id").primaryKey(),
    sourceId: integer("source_id").references(() => crawlSources.id, { onDelete: "set null" }),
    kind: varchar("kind", { length: 64 }).default("rss"),
    url: text("url").default(""),
    status: varchar("status", { length: 32 }).default("queued"),
    attempts: integer("attempts").default(0),
    maxAttempts: integer("max_attempts").default(3),
    nextRunAt: timestamp("next_run_at").defaultNow(),
    lastError: text("last_error").default(""),
    itemsFound: integer("items_found").default(0),
    itemsPublished: integer("items_published").default(0),
    itemsQueued: integer("items_queued").default(0),
    checkpoint: text("checkpoint").default(""),
    startedAt: timestamp("started_at"),
    finishedAt: timestamp("finished_at"),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    index("idx_crawl_jobs_status_next").on(table.status, table.nextRunAt),
    index("idx_crawl_jobs_source").on(table.sourceId),
  ]
);

/** Centralized advertisement configuration (Monetag Direct Link + formats). */
export const adSettings = pgTable("ad_settings", {
  id: serial("id").primaryKey(),
  enabled: boolean("enabled").default(true),
  directLinkUrl: text("direct_link_url").default("https://uplcm.com/4/12508332"),
  popupTitle: varchar("popup_title", { length: 300 }).default("Sponsored"),
  popupMessage: text("popup_message").default(""),
  popupCtaLabel: varchar("popup_cta_label", { length: 100 }).default("Visit sponsor"),
  maxPerSession: integer("max_per_session").default(2),
  cooldownMinutes: integer("cooldown_minutes").default(30),
  showOnMobile: boolean("show_on_mobile").default(true),
  showOnDesktop: boolean("show_on_desktop").default(true),
  delaySeconds: integer("delay_seconds").default(8),
  updatedAt: timestamp("updated_at").defaultNow(),
});

/** Genuine advertisement interaction analytics (impressions, clicks, closes). */
export const adEvents = pgTable(
  "ad_events",
  {
    id: serial("id").primaryKey(),
    event: varchar("event", { length: 32 }).notNull(),
    placement: varchar("placement", { length: 64 }).default("popup"),
    sessionId: varchar("session_id", { length: 200 }).default(""),
    userAgent: varchar("user_agent", { length: 500 }).default(""),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [index("idx_ad_events_event_created").on(table.event, table.createdAt)]
);

/** Indexing / SEO health snapshots for the private health dashboard. */
export const indexReports = pgTable(
  "index_reports",
  {
    id: serial("id").primaryKey(),
    kind: varchar("kind", { length: 64 }).notNull(),
    url: text("url").default(""),
    status: varchar("status", { length: 64 }).default(""),
    detail: text("detail").default(""),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [index("idx_index_reports_kind_created").on(table.kind, table.createdAt)]
);

/** Editorial revision history for articles (corrections transparency). */
export const editorialRevisions = pgTable(
  "editorial_revisions",
  {
    id: serial("id").primaryKey(),
    articleId: integer("article_id").references(() => articles.id, { onDelete: "cascade" }),
    summary: text("summary").default(""),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [index("idx_editorial_revisions_article").on(table.articleId)]
);
