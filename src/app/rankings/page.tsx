import type { Metadata } from "next";
import Link from "next/link";
import { listRankings } from "@/lib/content";
import { breadcrumbJsonLd, canonical, jsonLdScript } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Rankings — Top 10 Lists & Best-Of",
  description:
    "Dynamically maintained Top 10 rankings: AI tools, free AI tools, coding tools, video and image generators, open-source models, AI agents, animated movies, anime and more — with transparent methodology.",
  alternates: { canonical: "/rankings" },
  openGraph: {
    title: "Rankings · CineMax",
    description: "Top 10 lists and best-of rankings with transparent methodology.",
    url: canonical("/rankings"),
    type: "website",
  },
};

export default async function RankingsPage() {
  const rankings = await listRankings();

  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Rankings", path: "/rankings" },
  ]);

  return (
    <main className="content-page" id="main-content" tabIndex={-1}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(crumbs) }} />
      <header className="content-hero">
        <nav className="content-crumbs" aria-label="Breadcrumb">
          <Link href="/">CineMax</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Rankings</span>
        </nav>
        <h1>Rankings</h1>
        <p className="content-lede">
          Top 10 lists and best-of rankings, maintained from verified ratings,
          popularity, freshness, editorial quality and genuine engagement
          signals. Every ranking explains why each item is placed where it is.
        </p>
      </header>

      {rankings.length > 0 ? (
        <div className="content-grid">
          {rankings.map((ranking) => (
            <article key={ranking.id} className="content-card">
              <Link href={`/rankings/${ranking.slug}`} className="content-card-link" aria-label={ranking.title}>
                <div className="content-card-body">
                  <div className="content-card-meta">
                    <span className="content-card-category">{ranking.kind}</span>
                    {ranking.updatedAt && (
                      <time dateTime={new Date(ranking.updatedAt).toISOString()}>
                        Updated {new Date(ranking.updatedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                      </time>
                    )}
                  </div>
                  <h3 className="content-card-title">{ranking.title}</h3>
                  {ranking.description && <p className="content-card-excerpt">{ranking.description}</p>}
                </div>
              </Link>
            </article>
          ))}
        </div>
      ) : (
        <div className="content-empty">
          <h2>No rankings yet</h2>
          <p>Rankings are published as editorial research is completed.</p>
        </div>
      )}
    </main>
  );
}
