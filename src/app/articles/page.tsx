import type { Metadata } from "next";
import Link from "next/link";
import { listArticles } from "@/lib/content";
import { ArticleCard } from "@/components/ContentCard";
import { breadcrumbJsonLd, canonical, jsonLdScript } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Knowledge Library — Articles, Tutorials & Reviews",
  description:
    "Educational articles, tutorials, reviews and wiki-style knowledge pages on cinema, animation, AI and technology — original editorial work with sources.",
  alternates: { canonical: "/articles" },
  openGraph: {
    title: "Knowledge Library · CineMax",
    description: "Articles, tutorials, reviews and knowledge pages.",
    url: canonical("/articles"),
    type: "website",
  },
};

export default async function ArticlesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const articles = await listArticles({ search: q, limit: 96 });

  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Articles", path: "/articles" },
  ]);

  return (
    <main className="content-page" id="main-content" tabIndex={-1}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(crumbs) }} />
      <header className="content-hero">
        <nav className="content-crumbs" aria-label="Breadcrumb">
          <Link href="/">CineMax</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Articles</span>
        </nav>
        <h1>Knowledge Library</h1>
        <p className="content-lede">
          Educational articles, tutorials, reviews and wiki-style information
          pages — original editorial work, sourced and dated.
        </p>
      </header>

      <form className="content-search" action="/articles" method="get" role="search">
        <label className="content-search-label" htmlFor="articles-q">Search articles</label>
        <input
          id="articles-q"
          name="q"
          type="search"
          defaultValue={q ?? ""}
          placeholder="Search topics, tutorials, reviews…"
          autoComplete="off"
        />
        <button type="submit">Search</button>
      </form>

      {articles.length > 0 ? (
        <div className="content-grid">
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      ) : (
        <div className="content-empty">
          <h2>No articles yet</h2>
          <p>Knowledge pages appear here as editorial work is published.</p>
        </div>
      )}
    </main>
  );
}
