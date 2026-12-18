"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import MovieClient from "./MovieClient";
import type { SharedTitle } from "@/lib/share-server";
import { canonical, jsonLdScript, movieJsonLd } from "@/lib/seo";

function absoluteMediaUrl(value: string | null): string | undefined {
  if (!value) return undefined;
  try {
    return new URL(value, "https://cinemaxtv.space").href;
  } catch {
    return undefined;
  }
}

export default function MovieShell({
  id,
  params,
  title,
}: {
  id: string;
  params: Promise<{ id: string }>;
  title: SharedTitle | null;
}) {
  const [clientContentReady, setClientContentReady] = useState(false);
  const onContentReady = useCallback(() => setClientContentReady(true), []);
  const path = `/movie/${encodeURIComponent(id)}`;
  const image = title ? absoluteMediaUrl(title.backdropUrl || title.posterUrl) : undefined;
  const description = title?.description?.trim() || "";
  const structuredData = title
    ? title.type?.toLowerCase().includes("series")
      ? {
          "@context": "https://schema.org",
          "@type": "TVSeries",
          "@id": canonical(path),
          name: title.title,
          url: canonical(path),
          description: description || undefined,
          image,
          genre: title.genre?.split(",").map((item) => item.trim()).filter(Boolean),
          datePublished: title.year ? String(title.year) : undefined,
        }
      : movieJsonLd({
          title: title.title,
          description: description || title.title,
          path,
          image,
          year: title.year,
          genre: title.genre || undefined,
        })
    : null;

  return (
    <>
      {structuredData && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(structuredData) }} />
      )}
      {title && (
        <article className="movie-server-facts content-page" hidden={clientContentReady} aria-label={`${title.title} title details`}>
          <nav className="content-crumbs" aria-label="Breadcrumb">
            <Link href="/">CineMax</Link>
            <span aria-hidden="true">/</span>
            <Link href="/categories">Movies and series</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{title.title}</span>
          </nav>
          <header className="content-hero">
            <span className="content-eyebrow">
              {[title.type, title.year].filter(Boolean).join(" · ") || "Movie and series catalogue"}
            </span>
            <h1>{title.title}</h1>
            {description && <p className="content-lede">{description}</p>}
          </header>
          {image && (
          <figure className="movie-server-artwork">
            {/* External catalogue image hosts are dynamic; no broad remotePatterns or paid image proxy is configured. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image} alt={`${title.title} artwork`} width="1200" height="675" />
            </figure>
          )}
          <dl className="movie-server-facts-list">
            {title.year && <div><dt>Release year</dt><dd>{title.year}</dd></div>}
            {title.type && <div><dt>Format</dt><dd>{title.type}</dd></div>}
            {title.genre && <div><dt>Genres</dt><dd>{title.genre}</dd></div>}
          </dl>
          {title.genre && (
            <p className="movie-server-browse-link">
              Browse <Link href={`/category/${encodeURIComponent(title.genre.split(",")[0].trim().toLowerCase().replace(/\s+/g, "-"))}`}>
                related {title.genre.split(",")[0].trim()} titles
              </Link> in the CineMax collection.
            </p>
          )}
        </article>
      )}
      <MovieClient params={params} onContentReady={onContentReady} />
    </>
  );
}
