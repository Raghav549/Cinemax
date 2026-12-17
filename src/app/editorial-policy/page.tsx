import type { Metadata } from "next";
import { PolicyPage } from "@/components/PolicyPage";
import { canonical } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Editorial Policy",
  description:
    "CineMax editorial policy: how content is discovered, verified, written, attributed and corrected.",
  alternates: { canonical: "/editorial-policy" },
  openGraph: {
    title: "Editorial Policy · CineMax",
    description: "How CineMax discovers, verifies and publishes content.",
    url: canonical("/editorial-policy"),
    type: "website",
  },
};

export default function EditorialPolicyPage() {
  return (
    <PolicyPage
      title="Editorial Policy"
      lede="How CineMax discovers, verifies, writes, attributes and corrects the content it publishes."
      reviewed="December 2026"
      current="Editorial Policy"
      sections={[
        {
          id: "discovery",
          title: "Discovery",
          body: (
            <>
              <p>
                Content is discovered from permitted sources only: official
                announcements, RSS and Atom feeds, public sitemaps, Wikimedia
                resources, Wikidata, official AI company blogs and model release
                pages, GitHub releases, Hugging Face model cards, arXiv metadata
                and permitted entertainment information sources. We respect
                robots.txt, source terms, copyright and licensing, and never
                bypass authentication, paywalls or access restrictions.
              </p>
            </>
          ),
        },
        {
          id: "verification",
          title: "Verification",
          body: (
            <>
              <p>
                Discovered material is normalised, deduplicated by content hash,
                classified, and scored for source credibility, publication-date
                accuracy and freshness. Trustworthy, sufficiently complete and
                properly sourced material is published automatically; uncertain,
                conflicting, sensitive or incomplete information is routed to
                human review instead.
              </p>
              <p>
                Specifications, pricing, benchmark results and release dates are
                never fabricated. When information is unavailable, pages say so
                explicitly.
              </p>
            </>
          ),
        },
        {
          id: "originality",
          title: "Originality and attribution",
          body: (
            <>
              <p>
                CineMax publishes original summaries and editorial explanations
                written from verified information. Complete third-party articles
                are republished only when the licence or explicit permission
                allows it. Every item carries its original source link,
                attribution, genuine publication date and update date.
              </p>
            </>
          ),
        },
        {
          id: "rankings",
          title: "Rankings methodology",
          body: (
            <>
              <p>
                Rankings combine verified ratings, popularity, freshness,
                editorial quality, relevant capabilities and genuine engagement
                signals. Each ranking page explains its methodology and why each
                item is placed where it is. Ratings, reviews and statistics are
                never invented.
              </p>
            </>
          ),
        },
        {
          id: "corrections",
          title: "Corrections",
          body: (
            <>
              <p>
                Errors are corrected promptly, visibly, and recorded in the
                page&apos;s correction history. See the{" "}
                <a href="/corrections">corrections policy</a> for the full
                process.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
