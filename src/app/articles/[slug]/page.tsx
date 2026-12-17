import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getArticleBySlug, relatedArticles } from "@/lib/content";
import { ArticleCard } from "@/components/ContentCard";
import {
  articleJsonLd,
  breadcrumbJsonLd,
  canonical,
  excerptOf,
  jsonLdScript,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) return { title: "Article not found" };
  const description = article.excerpt || excerptOf(article.body ?? "");
  return {
    title: article.title,
    description,
    alternates: { canonical: `/articles/${article.slug}` },
    openGraph: {
      title: `${article.title} · CineMax`,
      description,
      url: canonical(`/articles/${article.slug}`),
      type: "article",
      publishedTime: article.publishedAt ? new Date(article.publishedAt).toISOString() : undefined,
      modifiedTime: article.updatedAt ? new Date(article.updatedAt).toISOString() : undefined,
      images: article.coverUrl ? [article.coverUrl] : undefined,
    },
    twitter: {
      card: article.coverUrl ? "summary_large_image" : "summary",
      title: article.title,
      description,
      images: article.coverUrl ? [article.coverUrl] : undefined,
    },
  };
}

export default async function ArticleDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) notFound();

  const related = await relatedArticles(article, 3);
  const published = article.publishedAt ? new Date(article.publishedAt) : null;
  const updated = article.updatedAt ? new Date(article.updatedAt) : null;

  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Articles", path: "/articles" },
    { name: article.title, path: `/articles/${article.slug}` },
  ]);
  const structured = articleJsonLd({
    title: article.title,
    excerpt: article.excerpt || excerptOf(article.body ?? ""),
    path: `/articles/${article.slug}`,
    image: article.coverUrl || undefined,
    publishedAt: published?.toISOString(),
    updatedAt: updated?.toISOString(),
    authorName: article.authorName ?? undefined,
    kind: article.kind ?? undefined,
  });

  return (
    <main className="content-page content-article" id="main-content" tabIndex={-1}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(crumbs) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(structured) }} />

      <nav className="content-crumbs" aria-label="Breadcrumb">
        <Link href="/">CineMax</Link>
        <span aria-hidden="true">/</span>
        <Link href="/articles">Articles</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{article.title}</span>
      </nav>

      <header className="content-hero">
        {article.category && <span className="content-eyebrow">{article.category}</span>}
        <h1>{article.title}</h1>
        {article.excerpt && <p className="content-lede">{article.excerpt}</p>}
        <div className="content-byline">
          <span>By {article.authorName || "CineMax Editorial"}</span>
          {published && (
            <time dateTime={published.toISOString()}>
              Published {published.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
            </time>
          )}
          {updated && published && updated.getTime() !== published.getTime() && (
            <span>Updated {updated.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</span>
          )}
          <span>{article.readingMinutes} min read</span>
        </div>
      </header>

      {article.coverUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={article.coverUrl} alt="" className="content-cover" loading="eager" decoding="async" />
      )}

      <article
        className="content-body"
        dangerouslySetInnerHTML={{ __html: article.body ?? "" }}
      />

      {(article.sourceUrl || article.attribution) && (
        <footer className="content-attribution">
          {article.sourceUrl && (
            <p>
              Source:{" "}
              <a href={article.sourceUrl} target="_blank" rel="noopener noreferrer">
                {article.sourceName || article.sourceUrl}
              </a>
            </p>
          )}
          {article.attribution && <p>{article.attribution}</p>}
          {article.licenseInfo && <p>Licence: {article.licenseInfo}</p>}
        </footer>
      )}

      {related.length > 0 && (
        <section className="content-related" aria-label="Related articles">
          <h2>Related articles</h2>
          <div className="content-grid">
            {related.map((item) => (
              <ArticleCard key={item.id} article={item} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
