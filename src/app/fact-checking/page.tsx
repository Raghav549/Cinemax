import type { Metadata } from "next";
import { PolicyPage } from "@/components/PolicyPage";
import { canonical } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Fact Checking Policy",
  description:
    "How CineMax verifies facts before publication: source credibility, cross-checking, and what happens when information conflicts.",
  alternates: { canonical: "/fact-checking" },
  openGraph: {
    title: "Fact Checking Policy · CineMax",
    description: "CineMax fact-checking standards and process.",
    url: canonical("/fact-checking"),
    type: "website",
  },
};

export default function FactCheckingPage() {
  return (
    <PolicyPage
      title="Fact Checking Policy"
      lede="The standards CineMax applies before anything is published — and what happens when information conflicts."
      reviewed="December 2026"
      current="Fact Checking"
      sections={[
        {
          id: "sources",
          title: "Source hierarchy",
          body: (
            <>
              <p>
                Official sources rank highest: company announcements, model
                release pages, model cards, research papers, and the primary
                publisher of the information. Reputable secondary reporting is
                used for context, never as the sole basis for specifications,
                pricing or dates.
              </p>
            </>
          ),
        },
        {
          id: "checks",
          title: "Checks applied",
          body: (
            <>
              <p>
                Every item is checked for source credibility, publication-date
                accuracy, freshness, internal consistency and completeness.
                Duplicate or near-duplicate content is detected by content
                hashing and similarity matching so the same story is never
                published twice under different URLs.
              </p>
            </>
          ),
        },
        {
          id: "conflicts",
          title: "Conflicting information",
          body: (
            <>
              <p>
                When sources conflict, the item is held for human review rather
                than published. If a conflict is resolved after publication, the
                page is updated, the update date changes, and the correction is
                recorded.
              </p>
            </>
          ),
        },
        {
          id: "unknowns",
          title: "Unknown information",
          body: (
            <>
              <p>
                When a specification, price, benchmark or date cannot be
                verified, the page states that it is not publicly disclosed or
                not yet verified. CineMax never fills gaps with plausible-looking
                invented data.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
