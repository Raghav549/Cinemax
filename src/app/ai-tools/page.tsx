import type { Metadata } from "next";
import Link from "next/link";
import { listAiTools } from "@/lib/content";
import { AiToolCard } from "@/components/ContentCard";
import { breadcrumbJsonLd, canonical, jsonLdScript } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "AI Tools Directory — Free, Paid & Open-Source AI Applications",
  description:
    "Discover AI tools for coding, writing, research, image and video generation, productivity and more. Filter by free, paid, freemium, open-source, offline and browser-based.",
  alternates: { canonical: "/ai-tools" },
  openGraph: {
    title: "AI Tools Directory · CineMax",
    description: "Searchable directory of AI applications, agents and developer tools.",
    url: canonical("/ai-tools"),
    type: "website",
  },
};

const PRICING_FILTERS = [
  { label: "All", value: "" },
  { label: "Free", value: "free" },
  { label: "Freemium", value: "freemium" },
  { label: "Paid", value: "paid" },
  { label: "Open source", value: "open-source" },
];

export default async function AiToolsPage({
  searchParams,
}: {
  searchParams: Promise<{ pricing?: string; q?: string }>;
}) {
  const { pricing, q } = await searchParams;
  const tools = await listAiTools({ pricingModel: pricing || undefined, search: q, limit: 96 });

  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "AI Tools", path: "/ai-tools" },
  ]);

  return (
    <main className="content-page" id="main-content" tabIndex={-1}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(crumbs) }} />
      <header className="content-hero">
        <nav className="content-crumbs" aria-label="Breadcrumb">
          <Link href="/">CineMax</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">AI Tools</span>
        </nav>
        <h1>AI Tools</h1>
        <p className="content-lede">
          A searchable directory of AI applications, agents and developer tools —
          with pricing, licensing, use cases and alternatives, verified against
          official sources.
        </p>
      </header>

      <form className="content-search" action="/ai-tools" method="get" role="search">
        <label className="content-search-label" htmlFor="ai-tools-q">Search AI tools</label>
        <input
          id="ai-tools-q"
          name="q"
          type="search"
          defaultValue={q ?? ""}
          placeholder="Search tools, organizations, use cases…"
          autoComplete="off"
        />
        <button type="submit">Search</button>
      </form>

      <nav className="content-filters" aria-label="Filter by pricing">
        {PRICING_FILTERS.map((filter) => (
          <Link
            key={filter.value || "all"}
            href={filter.value ? `/ai-tools?pricing=${filter.value}` : "/ai-tools"}
            className="content-filter"
            aria-current={(pricing || "") === filter.value ? "page" : undefined}
          >
            {filter.label}
          </Link>
        ))}
      </nav>

      {tools.length > 0 ? (
        <div className="content-grid">
          {tools.map((tool) => (
            <AiToolCard key={tool.id} tool={tool} />
          ))}
        </div>
      ) : (
        <div className="content-empty">
          <h2>No tools match</h2>
          <p>Try a different search or pricing filter. New tools are added as they are verified.</p>
        </div>
      )}
    </main>
  );
}
