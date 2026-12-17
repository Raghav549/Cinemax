import type { ReactNode } from "react";
import Link from "next/link";
import { breadcrumbJsonLd, jsonLdScript } from "@/lib/seo";

export type PolicySection = {
  id: string;
  title: string;
  body: ReactNode;
};

export function PolicyPage({
  title,
  lede,
  reviewed,
  sections,
  current,
}: {
  title: string;
  lede: string;
  reviewed: string;
  sections: PolicySection[];
  current: string;
}) {
  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: current, path: `/${current.toLowerCase().replace(/\s+/g, "-")}` },
  ]);

  return (
    <main className="legal-page" id="main-content" tabIndex={-1}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(crumbs) }} />
      <div className="legal-shell">
        <nav className="legal-crumbs" aria-label="Breadcrumb">
          <Link href="/">CINEMAX</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{current}</span>
        </nav>
        <header className="legal-hero">
          <span className="legal-eyebrow">CineMax</span>
          <h1>{title}</h1>
          <p className="legal-lede">{lede}</p>
          <div className="legal-hero-meta">
            <span>
              Applies to <strong>cinemaxtv.space</strong>
            </span>
            <span>
              Last reviewed <strong>{reviewed}</strong>
            </span>
          </div>
        </header>

        <div className="legal-body">
          <nav className="legal-toc" aria-label="On this page">
            <h2>On this page</h2>
            <ol>
              {sections.map((section, index) => (
                <li key={section.id}>
                  <a href={`#${section.id}`}>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    {section.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <article className="legal-doc">
            {sections.map((section, index) => (
              <section key={section.id} id={section.id} className="legal-section">
                <span className="legal-kicker">Section {String(index + 1).padStart(2, "0")}</span>
                <h2>{section.title}</h2>
                {section.body}
              </section>
            ))}
          </article>
        </div>
      </div>
    </main>
  );
}
