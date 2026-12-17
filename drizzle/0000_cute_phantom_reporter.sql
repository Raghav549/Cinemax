CREATE TABLE "ad_events" (
	"id" serial PRIMARY KEY NOT NULL,
	"event" varchar(32) NOT NULL,
	"placement" varchar(64) DEFAULT 'popup',
	"session_id" varchar(200) DEFAULT '',
	"user_agent" varchar(500) DEFAULT '',
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "ad_settings" (
	"id" serial PRIMARY KEY NOT NULL,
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
--> statement-breakpoint
CREATE TABLE "admins" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" varchar(200) NOT NULL,
	"password_hash" text NOT NULL,
	CONSTRAINT "admins_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "ai_models" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" varchar(300) NOT NULL,
	"name" varchar(300) NOT NULL,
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
	"benchmarks" jsonb DEFAULT '[]'::jsonb,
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
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "ai_models_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "ai_tools" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" varchar(300) NOT NULL,
	"name" varchar(300) NOT NULL,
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
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "ai_tools_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "articles" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" varchar(300) NOT NULL,
	"title" varchar(500) NOT NULL,
	"excerpt" text DEFAULT '',
	"body" text DEFAULT '',
	"kind" varchar(64) DEFAULT 'article',
	"category" varchar(200) DEFAULT '',
	"tags" text DEFAULT '',
	"author_id" integer,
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
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "articles_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "authors" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(200) NOT NULL,
	"slug" varchar(200) NOT NULL,
	"role" varchar(200) DEFAULT '',
	"bio" text DEFAULT '',
	"avatar_url" text DEFAULT '',
	"verified" boolean DEFAULT false,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "authors_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "categories" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(100) NOT NULL,
	"slug" varchar(100) NOT NULL,
	CONSTRAINT "categories_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "crawl_jobs" (
	"id" serial PRIMARY KEY NOT NULL,
	"source_id" integer,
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
--> statement-breakpoint
CREATE TABLE "crawl_sources" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(300) NOT NULL,
	"kind" varchar(64) NOT NULL,
	"url" text NOT NULL,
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
--> statement-breakpoint
CREATE TABLE "editorial_revisions" (
	"id" serial PRIMARY KEY NOT NULL,
	"article_id" integer,
	"summary" text DEFAULT '',
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "index_reports" (
	"id" serial PRIMARY KEY NOT NULL,
	"kind" varchar(64) NOT NULL,
	"url" text DEFAULT '',
	"status" varchar(64) DEFAULT '',
	"detail" text DEFAULT '',
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "model_versions" (
	"id" serial PRIMARY KEY NOT NULL,
	"model_id" integer NOT NULL,
	"version" varchar(100) NOT NULL,
	"release_date" varchar(64) DEFAULT '',
	"notes" text DEFAULT '',
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "movies" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" varchar(500) NOT NULL,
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
--> statement-breakpoint
CREATE TABLE "rankings" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" varchar(300) NOT NULL,
	"title" varchar(500) NOT NULL,
	"description" text DEFAULT '',
	"methodology" text DEFAULT '',
	"kind" varchar(64) DEFAULT 'top10',
	"items" jsonb DEFAULT '[]'::jsonb,
	"status" varchar(32) DEFAULT 'published',
	"updated_at" timestamp DEFAULT now(),
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "rankings_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "slides" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" varchar(500) NOT NULL,
	"subtitle" text DEFAULT '',
	"image_url" text DEFAULT '',
	"movie_id" integer,
	"sort_order" integer DEFAULT 0,
	"active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "watchlist" (
	"id" serial PRIMARY KEY NOT NULL,
	"session_id" varchar(200) NOT NULL,
	"movie_id" integer,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "articles" ADD CONSTRAINT "articles_author_id_authors_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."authors"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crawl_jobs" ADD CONSTRAINT "crawl_jobs_source_id_crawl_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."crawl_sources"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "editorial_revisions" ADD CONSTRAINT "editorial_revisions_article_id_articles_id_fk" FOREIGN KEY ("article_id") REFERENCES "public"."articles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "model_versions" ADD CONSTRAINT "model_versions_model_id_ai_models_id_fk" FOREIGN KEY ("model_id") REFERENCES "public"."ai_models"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "slides" ADD CONSTRAINT "slides_movie_id_movies_id_fk" FOREIGN KEY ("movie_id") REFERENCES "public"."movies"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "watchlist" ADD CONSTRAINT "watchlist_movie_id_movies_id_fk" FOREIGN KEY ("movie_id") REFERENCES "public"."movies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_ad_events_event_created" ON "ad_events" USING btree ("event","created_at");--> statement-breakpoint
CREATE INDEX "idx_ai_models_status" ON "ai_models" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_ai_models_org" ON "ai_models" USING btree ("organization");--> statement-breakpoint
CREATE INDEX "idx_ai_tools_status" ON "ai_tools" USING btree ("status");--> statement-breakpoint
CREATE INDEX "idx_ai_tools_pricing" ON "ai_tools" USING btree ("pricing_model");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_articles_content_hash" ON "articles" USING btree ("content_hash");--> statement-breakpoint
CREATE INDEX "idx_articles_status_kind" ON "articles" USING btree ("status","kind");--> statement-breakpoint
CREATE INDEX "idx_articles_published" ON "articles" USING btree ("published_at");--> statement-breakpoint
CREATE INDEX "idx_crawl_jobs_status_next" ON "crawl_jobs" USING btree ("status","next_run_at");--> statement-breakpoint
CREATE INDEX "idx_crawl_jobs_source" ON "crawl_jobs" USING btree ("source_id");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_crawl_sources_url" ON "crawl_sources" USING btree ("url");--> statement-breakpoint
CREATE INDEX "idx_editorial_revisions_article" ON "editorial_revisions" USING btree ("article_id");--> statement-breakpoint
CREATE INDEX "idx_index_reports_kind_created" ON "index_reports" USING btree ("kind","created_at");--> statement-breakpoint
CREATE INDEX "idx_model_versions_model" ON "model_versions" USING btree ("model_id");--> statement-breakpoint
CREATE INDEX "idx_rankings_status" ON "rankings" USING btree ("status");