import type { Metadata } from "next";
import { PolicyPage } from "@/components/PolicyPage";
import { canonical } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Contact CineMax",
  description:
    "Contact CineMax for corrections, licensing questions, content attribution, advertising enquiries and general feedback.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact CineMax",
    description: "How to reach the CineMax editorial team.",
    url: canonical("/contact"),
    type: "website",
  },
};

export default function ContactPage() {
  return (
    <PolicyPage
      title="Contact"
      lede="How to reach the CineMax editorial team — for corrections, licensing, attribution, advertising and feedback."
      reviewed="December 2026"
      current="Contact"
      sections={[
        {
          id: "corrections",
          title: "Corrections and fact-checking",
          body: (
            <>
              <p>
                If you find an error in any article, ranking, AI tool or model
                entry, please send the page URL, the claim you believe is wrong,
                and a source that supports the correction. Verified corrections
                are applied promptly and recorded in the page&apos;s correction
                history. See our <a href="/corrections">corrections policy</a>{" "}
                and <a href="/fact-checking">fact-checking policy</a>.
              </p>
            </>
          ),
        },
        {
          id: "licensing",
          title: "Licensing and attribution",
          body: (
            <>
              <p>
                Rights holders and licensors can request attribution updates,
                licence information changes, or removal of material that should
                not be referenced. Include the exact URL and the basis of your
                request. See <a href="/attributions">attributions</a> and{" "}
                <a href="/copyright">copyright</a>.
              </p>
            </>
          ),
        },
        {
          id: "advertising",
          title: "Advertising",
          body: (
            <>
              <p>
                Advertising enquiries are welcome. CineMax displays clearly
                labelled sponsored content only; see our{" "}
                <a href="/advertising">advertising disclosure</a> for how
                sponsorships are presented and identified.
              </p>
            </>
          ),
        },
        {
          id: "general",
          title: "General feedback",
          body: (
            <>
              <p>
                Suggestions for new utilities, rankings, or coverage areas are
                read and considered. CineMax does not accept paid placements in
                rankings or directories, and does not publish content in exchange
                for payment.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
