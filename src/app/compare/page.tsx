import type { Metadata } from "next";
import Link from "next/link";
import { getAiModelBySlug, getAiToolBySlug, listAiModels, listAiTools } from "@/lib/content";
import { breadcrumbJsonLd, canonical, jsonLdScript } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Compare AI Tools & Models Side by Side",
  description:
    "Side-by-side comparisons of AI tools and AI models: pricing, licensing, capabilities, context windows, benchmarks and use cases.",
  alternates: { canonical: "/compare" },
  openGraph: {
    title: "Compare AI Tools & Models · CineMax",
    description: "Side-by-side comparisons of AI tools and models.",
    url: canonical("/compare"),
    type: "website",
  },
};

type CompareType = "tool" | "model";

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; a?: string; b?: string }>;
}) {
  const { type, a, b } = await searchParams;
  const compareType: CompareType = type === "model" ? "model" : "tool";

  const [tools, models] = await Promise.all([listAiTools({ limit: 200 }), listAiModels({ limit: 200 })]);
  const options = compareType === "tool" ? tools : models;

  const [itemA, itemB] = await Promise.all([
    a ? (compareType === "tool" ? getAiToolBySlug(a) : getAiModelBySlug(a)) : null,
    b ? (compareType === "tool" ? getAiToolBySlug(b) : getAiModelBySlug(b)) : null,
  ]);

  const crumbs = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Compare", path: "/compare" },
  ]);

  const rows: Array<{ label: string; a: string; b: string }> = [];
  if (itemA && itemB && compareType === "tool" && "pricingModel" in itemA && "pricingModel" in itemB) {
    rows.push(
      { label: "Organization", a: itemA.organization || "—", b: itemB.organization || "—" },
      { label: "Pricing model", a: itemA.pricingModel || "Not specified", b: itemB.pricingModel || "Not specified" },
      { label: "Pricing details", a: itemA.pricingDetails || "Not publicly disclosed", b: itemB.pricingDetails || "Not publicly disclosed" },
      { label: "Free tier", a: itemA.freeTier ? "Yes" : "No", b: itemB.freeTier ? "Yes" : "No" },
      { label: "Open source", a: itemA.openSource ? "Yes" : "No", b: itemB.openSource ? "Yes" : "No" },
      { label: "Offline", a: itemA.offline ? "Yes" : "No", b: itemB.offline ? "Yes" : "No" },
      { label: "Browser-based", a: itemA.browserBased ? "Yes" : "No", b: itemB.browserBased ? "Yes" : "No" },
      { label: "API available", a: itemA.apiAvailable ? "Yes" : "No", b: itemB.apiAvailable ? "Yes" : "No" },
      { label: "Description", a: itemA.description || "—", b: itemB.description || "—" }
    );
  } else if (itemA && itemB && compareType === "model" && "contextWindow" in itemA && "contextWindow" in itemB) {
    rows.push(
      { label: "Organization", a: itemA.organization || "—", b: itemB.organization || "—" },
      { label: "Context window", a: itemA.contextWindow || "Not publicly disclosed", b: itemB.contextWindow || "Not publicly disclosed" },
      { label: "Parameters", a: itemA.parameters || "Not publicly disclosed", b: itemB.parameters || "Not publicly disclosed" },
      { label: "Modalities", a: itemA.modalities || "Not publicly disclosed", b: itemB.modalities || "Not publicly disclosed" },
      { label: "Reasoning", a: itemA.reasoning ? "Yes" : "No", b: itemB.reasoning ? "Yes" : "No" },
      { label: "Coding", a: itemA.coding ? "Yes" : "No", b: itemB.coding ? "Yes" : "No" },
      { label: "Image generation", a: itemA.imageGeneration ? "Yes" : "No", b: itemB.imageGeneration ? "Yes" : "No" },
      { label: "Video generation", a: itemA.videoGeneration ? "Yes" : "No", b: itemB.videoGeneration ? "Yes" : "No" },
      { label: "Open source", a: itemA.openSource ? "Yes" : "No", b: itemB.openSource ? "Yes" : "No" },
      { label: "License", a: itemA.license || "Not publicly disclosed", b: itemB.license || "Not publicly disclosed" },
      { label: "Pricing", a: itemA.pricingDetails || "Not publicly disclosed", b: itemB.pricingDetails || "Not publicly disclosed" },
      { label: "Description", a: itemA.description || "—", b: itemB.description || "—" }
    );
  }

  return (
    <main className="content-page" id="main-content" tabIndex={-1}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(crumbs) }} />
      <header className="content-hero">
        <nav className="content-crumbs" aria-label="Breadcrumb">
          <Link href="/">CineMax</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Compare</span>
        </nav>
        <h1>Compare</h1>
        <p className="content-lede">
          Side-by-side comparisons of AI tools and AI models — pricing, licensing,
          capabilities and use cases, from verified facts only.
        </p>
      </header>

      <nav className="content-filters" aria-label="Choose what to compare">
        <Link
          href="/compare?type=tool"
          className="content-filter"
          aria-current={compareType === "tool" ? "page" : undefined}
        >
          AI tools
        </Link>
        <Link
          href="/compare?type=model"
          className="content-filter"
          aria-current={compareType === "model" ? "page" : undefined}
        >
          AI models
        </Link>
      </nav>

      <form className="compare-picker" action="/compare" method="get">
        <input type="hidden" name="type" value={compareType} />
        <div className="compare-field">
          <label htmlFor="compare-a">{compareType === "tool" ? "First tool" : "First model"}</label>
          <select id="compare-a" name="a" defaultValue={a ?? ""} required>
            <option value="">Choose…</option>
            {options.map((option) => (
              <option key={option.id} value={option.slug}>
                {option.name}
              </option>
            ))}
          </select>
        </div>
        <div className="compare-field">
          <label htmlFor="compare-b">{compareType === "tool" ? "Second tool" : "Second model"}</label>
          <select id="compare-b" name="b" defaultValue={b ?? ""} required>
            <option value="">Choose…</option>
            {options.map((option) => (
              <option key={option.id} value={option.slug}>
                {option.name}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="content-cta">Compare</button>
      </form>

      {rows.length > 0 && itemA && itemB ? (
        <div className="compare-table-wrap">
          <table className="content-table compare-table">
            <thead>
              <tr>
                <th scope="col">Fact</th>
                <th scope="col">{itemA.name}</th>
                <th scope="col">{itemB.name}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label}>
                  <th scope="row">{row.label}</th>
                  <td>{row.a}</td>
                  <td>{row.b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="content-empty">
          <h2>Pick two to compare</h2>
          <p>Choose two {compareType === "tool" ? "tools" : "models"} above to see them side by side.</p>
        </div>
      )}
    </main>
  );
}
