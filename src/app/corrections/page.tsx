import type { Metadata } from "next";
import { PolicyPage } from "@/components/PolicyPage";
import { canonical } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Corrections Policy",
  description:
    "How CineMax handles errors: prompt, visible corrections with a recorded history, and how to request one.",
  alternates: { canonical: "/corrections" },
  openGraph: {
    title: "Corrections Policy · CineMax",
    description: "CineMax corrections process and transparency commitments.",
    url: canonical("/corrections"),
    type: "website",
  },
};

export default function CorrectionsPage() {
  return (
    <PolicyPage
      title="Corrections Policy"
      lede="Errors happen. This policy explains how CineMax corrects them — promptly, visibly, and with a recorded history."
      reviewed="December 2026"
      current="Corrections"
      sections={[
        {
          id: "commitment",
          title: "Our commitment",
          body: (
            <>
              <p>
                When CineMax publishes something incorrect, we correct it as
                quickly as possible, change the page&apos;s update date, and record
                the correction so readers can see what changed and when.
                Corrections are never made silently.
              </p>
            </>
          ),
        },
        {
          id: "request",
          title: "Requesting a correction",
          body: (
            <>
              <p>
                Send the page URL, the specific claim you believe is wrong, and
                a source supporting the correction via the{" "}
                <a href="/contact">contact page</a>. Verified corrections are
                applied promptly; if a claim cannot be verified either way, the
                page is updated to reflect the uncertainty.
              </p>
            </>
          ),
        },
        {
          id: "history",
          title: "Correction history",
          body: (
            <>
              <p>
                Each article keeps an editorial revision history. Significant
                changes — corrected facts, updated specifications, revised
                rankings — are summarised there. Minor formatting changes are
                not recorded.
              </p>
            </>
          ),
        },
        {
          id: "retractions",
          title: "Retractions",
          body: (
            <>
              <p>
                If a published item proves to be fundamentally wrong or based on
                a source that is withdrawn, it is retracted: the page is
                unpublished or replaced with a clear retraction notice, and the
                retraction is recorded.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
