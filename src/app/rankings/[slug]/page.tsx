import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getRankingBySlug, listRankings } from "@/lib/content";
import {
  breadcrumbJsonLd,
  canonical,
  itemListJsonLd,
  jsonLdScript,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

type RankingItem = {
  name?: string;
  title?: string;
  href?: string;
  url?: string;
  description?: string;
  why?: string;
  advantages?: string[];
  limitations?: string[];
  image?: string;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const ranking = await getRankingBySlug(slug);
  if (!ranking) return { title: "Ranking not found" };
  const description = ranking.description || `${ranking.title} — ranked on CineMax.`;
  return {
    title: ranking.title,
    description,
    alternates: { canonical: `/rankings/${ranking.slug}` },
    openGraph: {
      title: `${ranking.title} · CineMax`,
      description,
      url: canonical(`/rankings/${ranking.slug}`),
      type: "website",
    },
    twitter: {
      card: "summary",
      title: ranking.title,
      description,
    },
  };
}

export default async function RankingDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const ranking = await getRankingBySlug(slug);
  if (!ranking) notFound();

  const items = Array.isArray(ranking.items) ? (ranking.items as RankingItem[]) : [];
  const others = (await listRankings()).filter((item) => item.slug !== ranking.slug);

  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Rankings", path: "/rankings" },
    { name: ranking.title, path: `/rankings/${ranking.slug}` },
  ]);
  const listStructured = itemListJsonLd(
    items.map((item, index) => ({
      name: item.name || item.title || `Item ${index + 1}`,
      path: item.href || item.url || `/rankings/${ranking.slug}`,
    }))
  );

  return (
    <main className="content-page content-ranking" id="main-content" tabIndex={-1}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(crumbs) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(listStructured) }} />

      <nav className="content-crumbs" aria-label="Breadcrumb">
        <Link href="/">CineMax</Link>
        <span aria-hidden="true">/</span>
        <Link href="/rankings">Rankings</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{ranking.title}</span>
      </nav>

      <header className="content-hero">
        <span className="content-eyebrow">{ranking.kind}</span>
        <h1>{ranking.title}</h1>
        {ranking.description && <p className="content-lede">{ranking.description}</p>}
        {ranking.updatedAt && (
          <p className="content-byline">
            <span>
              Updated {new Date(ranking.updatedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
            </span>
          </p>
        )}
      </header>

      {ranking.methodology && (
        <section className="content-section content-methodology" aria-label="Ranking methodology">
          <h2>How this ranking is built</h2>
          <div className="content-body" dangerouslySetInnerHTML={{ __html: ranking.methodology }} />
        </section>
      )}

      <ol className="ranking-list">
        {items.map((item, index) => {
          const name = item.name || item.title || `Item ${index + 1}`;
          const href = item.href || item.url;
          return (
            <li key={index} className="ranking-item">
              <div className="ranking-position" aria-hidden="true">{index + 1}</div>
              <div className="ranking-item-body">
                <h2 className="ranking-item-title">
                  {href ? <Link href={href}>{name}</Link> : name}
                </h2>
                {item.description && <p>{item.description}</p>}
                {item.why && (
                  <p className="ranking-why">
                    <strong>Why #{index + 1}:</strong> {item.why}
                  </p>
                )}
                {item.advantages && item.advantages.length > 0 && (
                  <div className="ranking-pros-cons">
                    <div>
                      <h3>Advantages</h3>
                      <ul>{item.advantages.map((adv, i) => <li key={i}>{adv}</li>)}</ul>
                    </div>
                    {item.limitations && item.limitations.length > 0 && (
                      <div>
                        <h3>Limitations</h3>
                        <ul>{item.limitations.map((lim, i) => <li key={i}>{lim}</li>)}</ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {others.length > 0 && (
        <section className="content-related" aria-label="More rankings">
          <h2>More rankings</h2>
          <div className="content-grid">
            {others.map((other) => (
              <article key={other.id} className="content-card">
                <Link href={`/rankings/${other.slug}`} className="content-card-link" aria-label={other.title}>
                  <div className="content-card-body">
                    <h3 className="content-card-title">{other.title}</h3>
                    {other.description && <p className="content-card-excerpt">{other.description}</p>}
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
