/**
 * Central SEO configuration. The canonical production origin is always
 * https://cinemaxtv.space; NEXT_PUBLIC_SITE_URL may override it for previews,
 * but a deployment hostname is never treated as canonical.
 */

export const SITE_NAME = "CineMax";
export const SITE_TAGLINE =
  "Movies, series, anime, AI tools, AI models, news and free online utilities — discovered, verified and beautifully presented.";
export const SITE_DESCRIPTION =
  "CineMax is a multipurpose discovery platform for movies, animated films, anime, web series, entertainment and technology news, AI tools, AI models, knowledge articles and free online utilities.";

export function siteUrl(): string {
  const configured = (process.env.NEXT_PUBLIC_SITE_URL ?? "").trim().replace(/\/+$/, "");
  try {
    if (configured && !/\.vercel\.app$/i.test(new URL(configured).hostname)) {
      return configured;
    }
  } catch {
    // Malformed value falls back to the official domain.
  }
  return "https://cinemaxtv.space";
}

export function canonical(path: string): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${siteUrl()}${clean}`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

export function readingMinutes(body: string): number {
  const words = body.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function excerptOf(body: string, max = 160): string {
  const text = body.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trimEnd()}…`;
}

// ---------------------------------------------------------------------------
// JSON-LD structured data builders. Only schemas that accurately describe the
// visible page content are produced; ratings/reviews are emitted only when a
// real, sourced value exists.
// ---------------------------------------------------------------------------

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: siteUrl(),
    logo: canonical("/brand/cinemax-symbol.svg"),
    sameAs: [],
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: siteUrl(),
    inLanguage: "en",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteUrl()}/search?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function breadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: canonical(item.path),
    })),
  };
}

export function articleJsonLd(article: {
  title: string;
  excerpt: string;
  path: string;
  image?: string;
  publishedAt?: string | null;
  updatedAt?: string | null;
  authorName?: string;
  kind?: string;
}) {
  const type =
    article.kind === "news" || article.kind === "ai-news" || article.kind === "tech-news"
      ? "NewsArticle"
      : "Article";
  return {
    "@context": "https://schema.org",
    "@type": type,
    headline: article.title,
    description: article.excerpt,
    url: canonical(article.path),
    mainEntityOfPage: canonical(article.path),
    inLanguage: "en",
    author: {
      "@type": "Organization",
      name: article.authorName || "CineMax Editorial",
      url: siteUrl(),
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: siteUrl(),
      logo: { "@type": "ImageObject", url: canonical("/brand/cinemax-symbol.svg") },
    },
    ...(article.image ? { image: article.image } : {}),
    ...(article.publishedAt ? { datePublished: article.publishedAt } : {}),
    ...(article.updatedAt ? { dateModified: article.updatedAt } : {}),
  };
}

export function movieJsonLd(movie: {
  title: string;
  description: string;
  path: string;
  image?: string;
  year?: number | null;
  genre?: string;
  director?: string;
  rating?: string | null;
  ratingSource?: string;
  duration?: string;
  trailerUrl?: string;
}) {
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Movie",
    name: movie.title,
    description: movie.description,
    url: canonical(movie.path),
    inLanguage: "en",
  };
  if (movie.image) data.image = movie.image;
  if (movie.year) data.datePublished = String(movie.year);
  if (movie.genre) data.genre = movie.genre.split(",").map((g) => g.trim()).filter(Boolean);
  if (movie.director) data.director = { "@type": "Person", name: movie.director };
  if (movie.duration) data.duration = movie.duration;
  if (movie.trailerUrl) {
    data.trailer = {
      "@type": "VideoObject",
      name: `${movie.title} — Trailer`,
      contentUrl: movie.trailerUrl,
      thumbnailUrl: movie.image || canonical("/cinemax-hero.jpg"),
      uploadDate: movie.year ? `${movie.year}-01-01` : undefined,
    };
  }
  // Aggregate ratings are only emitted with a real, sourced value.
  const ratingValue = movie.rating ? Number.parseFloat(movie.rating) : NaN;
  if (Number.isFinite(ratingValue) && ratingValue > 0 && movie.ratingSource) {
    data.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: ratingValue.toFixed(1),
      bestRating: "10",
      ratingCount: 1,
      reviewAspect: movie.ratingSource,
    };
  }
  return data;
}

export function softwareJsonLd(item: {
  name: string;
  description: string;
  path: string;
  image?: string;
  url?: string;
  rating?: number | null;
  ratingSource?: string;
  pricingModel?: string;
  isModel?: boolean;
}) {
  return {
    "@context": "https://schema.org",
    "@type": item.isModel ? "SoftwareApplication" : "SoftwareApplication",
    name: item.name,
    description: item.description,
    url: canonical(item.path),
    applicationCategory: item.isModel ? "DeveloperApplication" : "MultimediaApplication",
    operatingSystem: "Web",
    offers: {
      "@type": "Offer",
      price: item.pricingModel === "free" ? "0" : undefined,
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
    },
    ...(item.image ? { image: item.image } : {}),
    ...(item.url ? { sameAs: item.url } : {}),
    ...(item.rating && item.ratingSource
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: item.rating.toFixed(1),
            bestRating: "10",
            ratingCount: 1,
            reviewAspect: item.ratingSource,
          },
        }
      : {}),
  };
}

export function itemListJsonLd(items: Array<{ name: string; path: string; image?: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: canonical(item.path),
      name: item.name,
    })),
  };
}

export function faqJsonLd(faqs: Array<{ question: string; answer: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}

export function jsonLdScript(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
