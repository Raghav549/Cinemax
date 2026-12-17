import type { Metadata } from "next";
import Link from "next/link";
import { listAiModels } from "@/lib/content";
import { AiModelCard } from "@/components/ContentCard";
import { breadcrumbJsonLd, canonical, jsonLdScript } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "AI Models Directory — LLMs, Image, Video & Reasoning Models",
  description:
    "Discover and track AI models: architecture, modalities, context windows, benchmarks, pricing, open-source status and version history — from official sources.",
  alternates: { canonical: "/ai-models" },
  openGraph: {
    title: "AI Models Directory · CineMax",
    description: "AI models with specs, benchmarks, pricing and version history.",
    url: canonical("/ai-models"),
    type: "website",
  },
};

export default async function AiModelsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; open?: string }>;
}) {
  const { q, open } = await searchParams;
  const models = await listAiModels({
    search: q,
    openSource: open === "1" ? true : undefined,
    limit: 96,
  });

  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "AI Models", path: "/ai-models" },
  ]);

  return (
    <main className="content-page" id="main-content" tabIndex={-1}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(crumbs) }} />
      <header className="content-hero">
        <nav className="content-crumbs" aria-label="Breadcrumb">
          <Link href="/">CineMax</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">AI Models</span>
        </nav>
        <h1>AI Models</h1>
        <p className="content-lede">
          Newly released and established AI models tracked from official sources —
          architecture, modalities, context windows, benchmarks, pricing and
          version history. Specifications are never fabricated: unavailable
          information is marked as such.
        </p>
      </header>

      <form className="content-search" action="/ai-models" method="get" role="search">
        <label className="content-search-label" htmlFor="ai-models-q">Search AI models</label>
        <input
          id="ai-models-q"
          name="q"
          type="search"
          defaultValue={q ?? ""}
          placeholder="Search models, organizations, modalities…"
          autoComplete="off"
        />
        <button type="submit">Search</button>
      </form>

      <nav className="content-filters" aria-label="Filter models">
        <Link
          href="/ai-models"
          className="content-filter"
          aria-current={!open ? "page" : undefined}
        >
          All models
        </Link>
        <Link
          href="/ai-models?open=1"
          className="content-filter"
          aria-current={open === "1" ? "page" : undefined}
        >
          Open source
        </Link>
      </nav>

      {models.length > 0 ? (
        <div className="content-grid">
          {models.map((model) => (
            <AiModelCard key={model.id} model={model} />
          ))}
        </div>
      ) : (
        <div className="content-empty">
          <h2>No models match</h2>
          <p>Try a different search. New models are added as official releases are verified.</p>
        </div>
      )}
    </main>
  );
}
