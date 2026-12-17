import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAiModelBySlug, getModelVersions, listAiModels } from "@/lib/content";
import { AiModelCard } from "@/components/ContentCard";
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
  const model = await getAiModelBySlug(slug);
  if (!model) return { title: "AI model not found" };
  const description = model.description || `${model.name} — AI model on CineMax.`;
  return {
    title: `${model.name} — AI Model`,
    description,
    alternates: { canonical: `/ai-models/${model.slug}` },
    openGraph: {
      title: `${model.name} · CineMax`,
      description,
      url: canonical(`/ai-models/${model.slug}`),
      type: "website",
      images: model.imageUrl ? [model.imageUrl] : undefined,
    },
    twitter: {
      card: model.imageUrl ? "summary_large_image" : "summary",
      title: model.name,
      description,
      images: model.imageUrl ? [model.imageUrl] : undefined,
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

type Benchmark = { name?: string; score?: string; source?: string };

export default async function AiModelDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const model = await getAiModelBySlug(slug);
  if (!model) notFound();

  const [versions, related] = await Promise.all([
    getModelVersions(model.id),
    listAiModels({ organization: model.organization || undefined, limit: 4 }),
  ]);
  const relatedModels = related.filter((item) => item.slug !== model.slug);

  const benchmarks = Array.isArray(model.benchmarks)
    ? (model.benchmarks as Benchmark[])
    : [];

  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "AI Models", path: "/ai-models" },
    { name: model.name, path: `/ai-models/${model.slug}` },
  ]);
  const structured = softwareJsonLd({
    name: model.name,
    description: model.description || model.longDescription || model.name,
    path: `/ai-models/${model.slug}`,
    image: model.imageUrl || undefined,
    url: model.websiteUrl || undefined,
    rating: model.rating,
    ratingSource: model.ratingSource || undefined,
    isModel: true,
  });

  return (
    <main className="content-page content-detail" id="main-content" tabIndex={-1}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(crumbs) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(structured) }} />

      <nav className="content-crumbs" aria-label="Breadcrumb">
        <Link href="/">CineMax</Link>
        <span aria-hidden="true">/</span>
        <Link href="/ai-models">AI Models</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{model.name}</span>
      </nav>

      <header className="content-hero">
        <span className="content-eyebrow">{model.organization || "AI Model"}</span>
        <h1>{model.name}</h1>
        {model.description && <p className="content-lede">{model.description}</p>}
        <div className="content-actions">
          {model.websiteUrl && (
            <a href={model.websiteUrl} target="_blank" rel="noopener noreferrer" className="content-cta">
              Official website
            </a>
          )}
          {model.docsUrl && (
            <a href={model.docsUrl} target="_blank" rel="noopener noreferrer" className="content-cta content-cta-secondary">
              Documentation
            </a>
          )}
          {model.githubUrl && (
            <a href={model.githubUrl} target="_blank" rel="noopener noreferrer" className="content-cta content-cta-secondary">
              GitHub
            </a>
          )}
          {model.paperUrl && (
            <a href={model.paperUrl} target="_blank" rel="noopener noreferrer" className="content-cta content-cta-secondary">
              Research paper
            </a>
          )}
          {model.modelCardUrl && (
            <a href={model.modelCardUrl} target="_blank" rel="noopener noreferrer" className="content-cta content-cta-secondary">
              Model card
            </a>
          )}
        </div>
      </header>

      <div className="content-detail-grid">
        <div className="content-detail-main">
          {model.longDescription && (
            <section className="content-section">
              <h2>About</h2>
              <div className="content-body" dangerouslySetInnerHTML={{ __html: model.longDescription }} />
            </section>
          )}

          {benchmarks.length > 0 && (
            <section className="content-section">
              <h2>Benchmarks</h2>
              <table className="content-table">
                <thead>
                  <tr>
                    <th scope="col">Benchmark</th>
                    <th scope="col">Score</th>
                    <th scope="col">Source</th>
                  </tr>
                </thead>
                <tbody>
                  {benchmarks.map((benchmark, index) => (
                    <tr key={index}>
                      <td>{benchmark.name || "—"}</td>
                      <td>{benchmark.score || "—"}</td>
                      <td>{benchmark.source || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          <ListBlock title="Use cases" value={model.useCases} />
          <ListBlock title="Advantages" value={model.advantages} />
          <ListBlock title="Limitations" value={model.limitations} />
          <ListBlock title="Alternatives" value={model.alternatives} />

          {versions.length > 0 && (
            <section className="content-section">
              <h2>Version history</h2>
              <ol className="content-timeline">
                {versions.map((version) => (
                  <li key={version.id}>
                    <strong>{version.version}</strong>
                    {version.releaseDate && <span> · {version.releaseDate}</span>}
                    {version.notes && <p>{version.notes}</p>}
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>

        <aside className="content-detail-aside" aria-label="Model facts">
          <h2>Facts</h2>
          <dl className="spec-list">
            <SpecRow label="Organization" value={model.organization} />
            <SpecRow label="Latest version" value={model.latestVersion || "Not publicly disclosed"} />
            <SpecRow label="Launch date" value={model.launchDate || "Not publicly disclosed"} />
            <SpecRow label="Architecture" value={model.architecture || "Not publicly disclosed"} />
            <SpecRow label="Modalities" value={model.modalities || "Not publicly disclosed"} />
            <SpecRow label="Context window" value={model.contextWindow || "Not publicly disclosed"} />
            <SpecRow label="Parameters" value={model.parameters || "Not publicly disclosed"} />
            <SpecRow label="Quantization" value={model.quantization || "Not publicly disclosed"} />
            <SpecRow label="Supported languages" value={model.supportedLanguages || "Not publicly disclosed"} />
            <SpecRow label="Reasoning" value={model.reasoning ? "Yes" : "No"} />
            <SpecRow label="Coding" value={model.coding ? "Yes" : "No"} />
            <SpecRow label="Image generation" value={model.imageGeneration ? "Yes" : "No"} />
            <SpecRow label="Video generation" value={model.videoGeneration ? "Yes" : "No"} />
            <SpecRow label="Audio" value={model.audioCapabilities || "Not publicly disclosed"} />
            <SpecRow label="Pricing" value={model.pricingDetails || "Not publicly disclosed"} />
            <SpecRow label="Free availability" value={model.freeAvailability || "Not publicly disclosed"} />
            <SpecRow label="Usage limitations" value={model.usageLimitations || "Not publicly disclosed"} />
            <SpecRow label="API available" value={model.apiAvailable ? "Yes" : "No"} />
            <SpecRow label="Open source" value={model.openSource ? "Yes" : "No"} />
            <SpecRow label="License" value={model.license || "Not publicly disclosed"} />
            <SpecRow label="Hardware requirements" value={model.hardwareRequirements || "Not publicly disclosed"} />
            <SpecRow label="Rating" value={model.rating ? `${model.rating.toFixed(1)}${model.ratingSource ? ` (${model.ratingSource})` : ""}` : "Not rated"} />
          </dl>
          {model.installation && (
            <div className="content-section">
              <h3>Installation</h3>
              <div className="content-body" dangerouslySetInnerHTML={{ __html: model.installation }} />
            </div>
          )}
        </aside>
      </div>

      {relatedModels.length > 0 && (
        <section className="content-related" aria-label="Related models">
          <h2>Related models</h2>
          <div className="content-grid">
            {relatedModels.map((item) => (
              <AiModelCard key={item.id} model={item} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
