import type { Metadata } from "next";
import Link from "next/link";
import { listArticles } from "@/lib/content";
import { ArticleCard } from "@/components/ContentCard";
import { canonical, breadcrumbJsonLd, jsonLdScript } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "News — Entertainment, Technology & AI",
  description:
    "Latest entertainment news, technology news and artificial intelligence news, verified against official sources and published with attribution.",
  alternates: { canonical: "/news" },
  openGraph: {
    title: "News — Entertainment, Technology & AI · CineMax",
    description:
      "Latest entertainment, technology and AI news, verified against official sources.",
    url: canonical("/news"),
    type: "website",
  },
};

const KIND_FILTERS = [
  { label: "All news", value: "" },
  { label: "Entertainment", value: "entertainment-news" },
  { label: "Technology", value: "tech-news" },
  { label: "Artificial Intelligence", value: "ai-news" },
];

export default async function NewsPage({
  searchParams,
}: {
  searchParams: Promise<{ kind?: string }>;
}) {
  const { kind } = await searchParams;
  const articles = await listArticles({ kind: kind || undefined, limit: 48 });

  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "News", path: "/news" },
  ]);

  return (
    <main className="content-page" id="main-content" tabIndex={-1}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(crumbs) }} />
      <header className="content-hero">
        <nav className="content-crumbs" aria-label="Breadcrumb">
          <Link href="/">CineMax</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">News</span>
        </nav>
        <h1>News</h1>
        <p className="content-lede">
          Entertainment, technology and artificial intelligence news — discovered from
          official sources, verified, and published with attribution and dates.
        </p>
      </header>

      <nav className="content-filters" aria-label="Filter news by topic">
        {KIND_FILTERS.map((filter) => (
          <Link
            key={filter.value || "all"}
            href={filter.value ? `/news?kind=${filter.value}` : "/news"}
            className="content-filter"
            aria-current={(kind || "") === filter.value ? "page" : undefined}
          >
            {filter.label}
          </Link>
        ))}
      </nav>

      {articles.length > 0 ? (
        <div className="content-grid">
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      ) : (
        <div className="content-empty">
          <h2>No stories yet</h2>
          <p>
            New stories appear here automatically as the discovery engine verifies
            them from official sources. Check back soon.
          </p>
        </div>
      )}
    </main>
  );
}
