import type { Metadata } from "next";
import Link from "next/link";
import { TOOLS } from "@/lib/tools";
import { breadcrumbJsonLd, canonical, jsonLdScript } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Free Online Utilities — No Account, No API Keys",
  description:
    "Ten free browser-based utilities: subtitle timing, marathon planning, colour extraction, AI hardware and token calculators, video storage, metadata cleaning, text diff, QR generation and screen simulation. Everything runs locally.",
  alternates: { canonical: "/tools" },
  openGraph: {
    title: "Free Online Utilities · CineMax",
    description: "Ten free browser-based utilities that run entirely on your device.",
    url: canonical("/tools"),
    type: "website",
  },
};

export default function ToolsPage() {
  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Utilities", path: "/tools" },
  ]);

  return (
    <main className="content-page" id="main-content" tabIndex={-1}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(crumbs) }} />
      <header className="content-hero">
        <nav className="content-crumbs" aria-label="Breadcrumb">
          <Link href="/">CineMax</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Utilities</span>
        </nav>
        <h1>Free Online Utilities</h1>
        <p className="content-lede">
          Ten useful tools that work without paid APIs, external AI APIs, account
          registration or server-side processing. Everything runs in your
          browser — your files never leave your device.
        </p>
      </header>

      <div className="content-grid">
        {TOOLS.map((tool, index) => (
          <article key={tool.slug} className="content-card">
            <Link href={`/tools/${tool.slug}`} className="content-card-link" aria-label={tool.name}>
              <div className="content-card-body">
                <div className="content-card-meta">
                  <span className="content-card-category">{tool.category}</span>
                  <span>Tool {index + 1} of 10</span>
                </div>
                <h3 className="content-card-title">{tool.name}</h3>
                <p className="content-card-excerpt">{tool.tagline}</p>
                <p className="content-card-excerpt">{tool.description}</p>
              </div>
            </Link>
          </article>
        ))}
      </div>
    </main>
  );
}
