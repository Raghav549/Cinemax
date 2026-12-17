import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAiToolBySlug, listAiTools } from "@/lib/content";
import { AiToolCard } from "@/components/ContentCard";
import {
  breadcrumbJsonLd,
  canonical,
  jsonLdScript,
  softwareJsonLd,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const tool = await getAiToolBySlug(slug);
  if (!tool) return { title: "AI tool not found" };
  const description = tool.description || `${tool.name} — AI tool on CineMax.`;
  return {
    title: `${tool.name} — AI Tool`,
    description,
    alternates: { canonical: `/ai-tools/${tool.slug}` },
    openGraph: {
      title: `${tool.name} · CineMax`,
      description,
      url: canonical(`/ai-tools/${tool.slug}`),
      type: "website",
      images: tool.imageUrl ? [tool.imageUrl] : undefined,
    },
    twitter: {
      card: tool.imageUrl ? "summary_large_image" : "summary",
      title: tool.name,
      description,
      images: tool.imageUrl ? [tool.imageUrl] : undefined,
    },
  };
}

function SpecRow({ label, value }: { label: string; value: string | null | undefined }) {
  if (!value) return null;
  return (
    <div className="spec-row">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function ListBlock({ title, value }: { title: string; value: string | null | undefined }) {
  if (!value) return null;
  const items = value.split(/\n|;/).map((item) => item.trim()).filter(Boolean);
  if (!items.length) return null;
  return (
    <section className="content-section">
      <h2>{title}</h2>
      <ul className="content-list">
        {items.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

export default async function AiToolDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const tool = await getAiToolBySlug(slug);
  if (!tool) notFound();

  const related = (await listAiTools({ category: tool.category || undefined, limit: 4 })).filter(
    (item) => item.slug !== tool.slug
  );

  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "AI Tools", path: "/ai-tools" },
    { name: tool.name, path: `/ai-tools/${tool.slug}` },
  ]);
  const structured = softwareJsonLd({
    name: tool.name,
    description: tool.description || tool.longDescription || tool.name,
    path: `/ai-tools/${tool.slug}`,
    image: tool.imageUrl || undefined,
    url: tool.websiteUrl || undefined,
    rating: tool.rating,
    ratingSource: tool.ratingSource || undefined,
    pricingModel: tool.pricingModel ?? undefined,
  });

  return (
    <main className="content-page content-detail" id="main-content" tabIndex={-1}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(crumbs) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(structured) }} />

      <nav className="content-crumbs" aria-label="Breadcrumb">
        <Link href="/">CineMax</Link>
        <span aria-hidden="true">/</span>
        <Link href="/ai-tools">AI Tools</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{tool.name}</span>
      </nav>

      <header className="content-hero">
        <span className="content-eyebrow">{tool.category || "AI Tool"}</span>
        <h1>{tool.name}</h1>
        {tool.organization && <p className="content-lede">by {tool.organization}</p>}
        {tool.description && <p className="content-lede">{tool.description}</p>}
        <div className="content-actions">
          {tool.websiteUrl && (
            <a href={tool.websiteUrl} target="_blank" rel="noopener noreferrer" className="content-cta">
              Official website
            </a>
          )}
          {tool.docsUrl && (
            <a href={tool.docsUrl} target="_blank" rel="noopener noreferrer" className="content-cta content-cta-secondary">
              Documentation
            </a>
          )}
          {tool.githubUrl && (
            <a href={tool.githubUrl} target="_blank" rel="noopener noreferrer" className="content-cta content-cta-secondary">
              GitHub
            </a>
          )}
        </div>
      </header>

      <div className="content-detail-grid">
        <div className="content-detail-main">
          {tool.longDescription && (
            <section className="content-section">
              <h2>About</h2>
              <div className="content-body" dangerouslySetInnerHTML={{ __html: tool.longDescription }} />
            </section>
          )}
          <ListBlock title="Use cases" value={tool.useCases} />
          <ListBlock title="Advantages" value={tool.advantages} />
          <ListBlock title="Limitations" value={tool.limitations} />
          <ListBlock title="Alternatives" value={tool.alternatives} />
        </div>

        <aside className="content-detail-aside" aria-label="Tool facts">
          <h2>Facts</h2>
          <dl className="spec-list">
            <SpecRow label="Pricing model" value={tool.pricingModel} />
            <SpecRow label="Pricing details" value={tool.pricingDetails || "Not publicly disclosed"} />
            <SpecRow label="Free tier" value={tool.freeTier ? "Yes" : "No"} />
            <SpecRow label="Open source" value={tool.openSource ? "Yes" : "No"} />
            <SpecRow label="Offline" value={tool.offline ? "Yes" : "No"} />
            <SpecRow label="Browser-based" value={tool.browserBased ? "Yes" : "No"} />
            <SpecRow label="API available" value={tool.apiAvailable ? "Yes" : "No"} />
            <SpecRow label="Launch date" value={tool.launchDate || "Not publicly disclosed"} />
            <SpecRow label="Rating" value={tool.rating ? `${tool.rating.toFixed(1)}${tool.ratingSource ? ` (${tool.ratingSource})` : ""}` : "Not rated"} />
          </dl>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="content-related" aria-label="Related AI tools">
          <h2>Related tools</h2>
          <div className="content-grid">
            {related.map((item) => (
              <AiToolCard key={item.id} tool={item} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
