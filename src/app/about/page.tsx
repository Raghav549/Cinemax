import type { Metadata } from "next";
import { PolicyPage } from "@/components/PolicyPage";
import { canonical } from "@/lib/seo";

export const metadata: Metadata = {
  title: "About CineMax",
  description:
    "CineMax is a multipurpose discovery platform for movies, series, anime, AI tools, AI models, news, knowledge and free online utilities.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About CineMax",
    description: "What CineMax is, what it covers, and how it works.",
    url: canonical("/about"),
    type: "website",
  },
};

export default function AboutPage() {
  return (
    <PolicyPage
      title="About CineMax"
      lede="CineMax is a multipurpose discovery platform that brings movies, series, anime, entertainment and technology news, AI tools, AI models, knowledge articles and free online utilities into one fast, trustworthy place."
      reviewed="December 2026"
      current="About"
      sections={[
        {
          id: "what",
          title: "What CineMax is",
          body: (
            <>
              <p>
                CineMax (cinemaxtv.space) is a discovery platform, not a content
                host. It helps you find movies, animated films, anime and web
                series to watch, follow AI tools and models as they launch, read
                verified news and knowledge articles, and use free browser-based
                utilities — all without an account.
              </p>
              <p>
                Every section is built on the same principles: original editorial
                work, verified facts, clear attribution, honest dates, and no
                fabricated ratings, statistics or specifications.
              </p>
            </>
          ),
        },
        {
          id: "sections",
          title: "What you can do here",
          body: (
            <>
              <p>
                <strong>Watch and discover.</strong> Browse the movie library,
                save titles to your watchlist, pick up where you left off, and
                explore collections by genre, language and type.
              </p>
              <p>
                <strong>Follow AI.</strong> The AI tools and AI models directories
                track new releases from official sources — pricing, licensing,
                capabilities, benchmarks and version history, with unavailable
                information clearly marked.
              </p>
              <p>
                <strong>Read.</strong> News and knowledge articles are original
                editorial summaries of verified information, always linking to
                the original source.
              </p>
              <p>
                <strong>Use free utilities.</strong> Ten browser-based tools —
                subtitle timing, marathon planning, colour extraction, hardware
                and token calculators, metadata cleaning, text comparison, QR
                generation and screen simulation — run entirely on your device.
                No uploads, no accounts, no API keys.
              </p>
            </>
          ),
        },
        {
          id: "how",
          title: "How content is produced",
          body: (
            <>
              <p>
                Content is discovered from permitted sources — official
                announcements, RSS and Atom feeds, public sitemaps, Wikimedia
                resources, Wikidata, official AI company blogs, GitHub releases,
                Hugging Face model cards and arXiv metadata — then normalised,
                deduplicated, classified and scored for credibility before
                publication. Uncertain or incomplete information goes to human
                review instead of being published.
              </p>
              <p>
                Third-party articles are never republished in full unless the
                licence or explicit permission allows it. CineMax writes its own
                summaries and explanations, and always links to the original.
              </p>
            </>
          ),
        },
        {
          id: "identity",
          title: "Identity and contact",
          body: (
            <>
              <p>
                CineMax operates at <strong>cinemaxtv.space</strong>. All
                canonical URLs, sharing links and metadata point to this domain.
                For corrections, licensing questions or advertising enquiries,
                see the <a href="/contact">contact page</a> and our{" "}
                <a href="/editorial-policy">editorial policy</a>.
              </p>
            </>
          ),
        },
      ]}
    />
  );
}
