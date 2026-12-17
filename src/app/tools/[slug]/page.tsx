import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTool, TOOLS } from "@/lib/tools";
import { breadcrumbJsonLd, canonical, faqJsonLd, jsonLdScript } from "@/lib/seo";
import ToolShell from "@/components/tools/ToolShell";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) return { title: "Tool not found" };
  return {
    title: `${tool.name} — Free Online Tool`,
    description: tool.description,
    alternates: { canonical: `/tools/${tool.slug}` },
    openGraph: {
      title: `${tool.name} · CineMax`,
      description: tool.description,
      url: canonical(`/tools/${tool.slug}`),
      type: "website",
    },
    twitter: {
      card: "summary",
      title: tool.name,
      description: tool.description,
    },
  };
}

export default async function ToolPage({ params }: PageProps) {
  const { slug } = await params;
  const tool = getTool(slug);
  if (!tool) notFound();

  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Utilities", path: "/tools" },
    { name: tool.name, path: `/tools/${tool.slug}` },
  ]);
  const faq = faqJsonLd(tool.faqs);
  const others = TOOLS.filter((item) => item.slug !== tool.slug);

  return (
    <main className="content-page" id="main-content" tabIndex={-1}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(crumbs) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(faq) }} />

      <nav className="content-crumbs" aria-label="Breadcrumb">
        <Link href="/">CineMax</Link>
        <span aria-hidden="true">/</span>
        <Link href="/tools">Utilities</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{tool.name}</span>
      </nav>

      <header className="content-hero">
        <span className="content-eyebrow">{tool.category}</span>
        <h1>{tool.name}</h1>
        <p className="content-lede">{tool.description}</p>
        <p className="tool-privacy-note">
          Privacy: this tool runs entirely in your browser. No files are uploaded,
          no account is required, and no data leaves your device.
        </p>
      </header>

      <ToolShell slug={tool.slug} />

      <section className="content-section" aria-label="Frequently asked questions">
        <h2>Frequently asked questions</h2>
        {tool.faqs.map((item) => (
          <details key={item.question} className="tool-faq">
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </section>

      <section className="content-related" aria-label="More utilities">
        <h2>More utilities</h2>
        <div className="content-grid">
          {others.map((other) => (
            <article key={other.slug} className="content-card">
              <Link href={`/tools/${other.slug}`} className="content-card-link" aria-label={other.name}>
                <div className="content-card-body">
                  <div className="content-card-meta">
                    <span className="content-card-category">{other.category}</span>
                  </div>
                  <h3 className="content-card-title">{other.name}</h3>
                  <p className="content-card-excerpt">{other.tagline}</p>
                </div>
              </Link>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
