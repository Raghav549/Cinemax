import type { Metadata } from "next";
import { PolicyPage } from "@/components/PolicyPage";
import { canonical } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Advertising Disclosure",
  description:
    "How CineMax displays advertising: clearly labelled sponsored content, frequency limits, and what sponsorships never do.",
  alternates: { canonical: "/advertising" },
  openGraph: {
    title: "Advertising Disclosure · CineMax",
    description: "CineMax advertising standards and disclosure.",
    url: canonical("/advertising"),
    type: "website",
  },
};

export default function AdvertisingPage() {
  return (
    <PolicyPage
      title="Advertising Disclosure"
      lede="How CineMax displays advertising — clearly labelled, frequency-limited, and never in the way of your content."
      reviewed="December 2026"
      current="Advertising"
      sections={[
        {
          id: "labelled",
          title: "Always labelled",
          body: (
            <>
              <p>
                Every advertisement on CineMax is clearly labelled as sponsored
                at the point where it appears. Sponsored links use{" "}
                <code>rel=&quot;sponsored nofollow&quot;</code> so search engines
                and readers alike can distinguish them from editorial links.
              </p>
            </>
          ),
        },
        {
          id: "limits",
          title: "Frequency limits",
          body: (
            <>
              <p>
                Sponsored popups appear at most twice per browser session, with
                a cooldown between appearances, and only on the device classes
                enabled in the advertising configuration. They never appear
                while a video is playing fullscreen.
              </p>
            </>
          ),
        },
        {
          id: "never",
          title: "What advertising never does",
          body: (
            <>
              <p>
                Advertising on CineMax never hijacks navigation, playback,
                download or ordinary page clicks; never generates artificial
                clicks; never triggers hidden requests; never bypasses browser
                popup restrictions; and never creates forced redirect loops. The
                only outbound advertising action is the explicit sponsored
                button you choose to press.
              </p>
            </>
          ),
        },
        {
          id: "editorial",
          title: "Editorial independence",
          body: (
            <>
              <p>
                Sponsorship never influences rankings, directory placement,
                reviews or news coverage. CineMax does not accept paid placements
                in rankings or directories, and does not publish content in
                exchange for payment.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
