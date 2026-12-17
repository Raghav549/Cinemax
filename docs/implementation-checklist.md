# CineMax Multipurpose Platform — Implementation Checklist

Primary domain: https://cinemaxtv.space (canonical everywhere)

## Phase 1 — Monetag + Private Admin (Priorities 1–2)
- [ ] public/sw.js: Monetag original file verbatim + app offline logic merged
- [ ] next.config.ts: /sw.js served as JS, no-cache, Service-Worker-Allowed
- [ ] Sponsored popup component (session-capped, accessible, labelled)
- [ ] Ad settings table + public config API + admin controls + click analytics
- [ ] Remove all public /gate-keeper references (Header, footer, HeroSlider, Android)
- [ ] middleware.ts: admin route protection, canonical host redirects, X-Robots-Tag
- [ ] gate-keeper layout: noindex/nofollow/noarchive metadata
- [ ] Login rate limiting

## Phase 2 — Database (Priority 13)
- [ ] schema.ts: articles, news, ai_tools, ai_models, model_versions, rankings,
      crawl_sources, crawl_jobs, ad_settings, ad_events, index_reports, authors
- [ ] ensure-schema.ts: new tables + indexes
- [ ] Drizzle migration SQL in drizzle/

## Phase 3 — SEO infrastructure (Priority 9–10)
- [ ] robots.txt (app/robots.ts) + sitemap index (app/sitemap.ts)
- [ ] Split sitemaps: movies, news, articles, ai-tools, ai-models, tools, rankings, pages
- [ ] Structured data helpers (Organization, WebSite, BreadcrumbList, Article,
      Movie, SoftwareApplication, ItemList, VideoObject)
- [ ] Canonical URLs + OG/Twitter metadata on every new page
- [ ] llms.txt, RSS/Atom feeds (/feed.xml, /news/feed.xml)
- [ ] Policy pages: about, contact, editorial-policy, fact-checking, corrections,
      advertising, terms (privacy/license/copyright/disclaimer/attributions exist)

## Phase 4 — Content sections (Priority 3, 5, 6, 7)
- [ ] /news + /news/[slug]
- [ ] /ai-tools + /ai-tools/[slug] (filters: free/paid/freemium/open-source/…)
- [ ] /ai-models + /ai-models/[slug] (specs, benchmarks, pricing, versions)
- [ ] /articles + /articles/[slug] (knowledge library)
- [ ] /rankings + /rankings/[slug] (Top 10 pages with methodology)
- [ ] /compare (side-by-side)
- [ ] /tools hub + 10 tool pages
- [ ] Homepage: news/AI/tools/articles sections (server-rendered)
- [ ] Universal search API (/api/search) + UI integration

## Phase 5 — 10 utilities (Priority 8)
- [ ] Subtitle Time Machine (SRT/VTT)
- [ ] Movie Marathon Planner
- [ ] Color Palette Extractor
- [ ] AI Hardware Compatibility Calculator
- [ ] Prompt Token & Context Budget Analyzer
- [ ] Video Storage & Bitrate Calculator
- [ ] Metadata Inspector & Cleaner
- [ ] Text Diff & Duplicate Detector
- [ ] Offline QR Studio
- [ ] Screen Size / Aspect Ratio / Cinema Crop Simulator

## Phase 6 — Crawler engine (Priority 4)
- [ ] SSRF-safe fetcher (robots.txt, ETag, Last-Modified, backoff, size caps)
- [ ] RSS/Atom parser + arXiv/HuggingFace/GitHub/Wikimedia adapters
- [ ] Normalization, dedup (content hash), classification, credibility scoring
- [ ] Review queue (status workflow), auto-publish trusted content
- [ ] /api/cron/crawl + vercel.json cron schedule + CRON_SECRET
- [ ] Source health monitoring + checkpoints in DB

## Phase 7 — Admin dashboard (Priority 13)
- [ ] Tabs: overview, movies, slides, categories, articles, AI tools, AI models,
      rankings, crawler, ads, SEO health
- [ ] CRUD + publish/unpublish/archive for new sections
- [ ] Ad controls: enable/disable, placement, frequency, device targeting, cooldown
- [ ] Crawler controls: sources, manual refresh, job status, failed-job retry

## Phase 8 — IndexNow + health (Priority 11)
- [ ] IndexNow key file + /api/indexnow endpoint
- [ ] SEO health dashboard (admin): sitemap counts, crawl status, structured data
- [ ] Daily health check script

## Phase 9 — Security + performance (Priorities 12, 15)
- [ ] CSP headers (Monetag-compatible), HSTS, X-Frame-Options, etc.
- [ ] Rate limiting on auth + ad click endpoints
- [ ] Image optimization, font loading (already local), code splitting

## Phase 10 — Testing + verification (Priority 16)
- [ ] typecheck, lint, production build
- [ ] Playwright tests: new routes, tools, ads, admin protection
- [ ] Verify /sw.js, /robots.txt, /sitemap.xml locally
- [ ] Three verification cycles
