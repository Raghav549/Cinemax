"use client";

import { Suspense, use, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCatalogue } from "@/components/CatalogueProvider";
import { useWatchlist } from "@/components/WatchlistProvider";
import MovieRow from "@/components/MovieRow";
import DetailTrailerBackdrop from "@/components/DetailTrailerBackdrop";
import PlaybackOverlay, { resolvePlaybackSource } from "@/components/PlaybackOverlay";
import { needsServerResolution } from "@/lib/playback/classify";
import { prefetchPlaybackPlan } from "@/lib/playback/plan-cache";
import CinematicButton, { CinematicLink } from "@/components/CinematicButton";
import EmptyState from "@/components/EmptyState";
import Icon from "@/components/Icon";
import { DetailSkeleton, RelatedSkeleton } from "@/components/Skeletons";
import { isOfficialExternal, isUpcomingMovie, matchesCollection, tokens, type CatalogueMovie } from "@/lib/catalogue";
import { hasNativeShell } from "@/lib/open-external";
import { catalogueTokens, platformsForMovie } from "@/lib/platforms";
import PlatformLogo from "@/components/PlatformLogo";
import { isPortraitMobileViewport, requestBrowserImmersive } from "@/lib/playback/immersive";
import { shareTitle, type ShareOutcome } from "@/lib/share";

function subscribeResumeChanges(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("cinemax:resume-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("cinemax:resume-change", callback);
  };
}

function formatClock(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.floor(totalSeconds % 60);
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
    : `${minutes}:${String(seconds).padStart(2, "0")}`;
}

/** Enter browser fullscreen in the Watch Now gesture before React mounts the player. */
function requestHandsetImmersiveFullscreen() {
  if (typeof document === "undefined" || hasNativeShell() || !isPortraitMobileViewport()) return;
  void requestBrowserImmersive(document.documentElement);
}

function LoadingState() {
  return (
    <main className="movie-detail-page" id="main-content" tabIndex={-1} aria-busy="true" aria-label="Loading title">
      <div className="detail-backdrop detail-loading">
        <div className="hero-image-fallback" />
        <div className="detail-hero-copy">
          <div className="shimmer hero-skeleton-title" />
          <div className="shimmer hero-skeleton-meta" />
          <div className="shimmer hero-skeleton-button" />
        </div>
      </div>
      <div className="detail-content detail-content-loading">
        <DetailSkeleton />
      </div>
    </main>
  );
}

function MovieDetails({ params, onContentReady }: { params: Promise<{ id: string }>; onContentReady?: () => void }) {
  const { id } = use(params);
  const searchParams = useSearchParams();
  const autoplay = searchParams.get("play") === "1";
  const { movies: catalogue, loading: catalogueLoading } = useCatalogue();
  const { savedIds, pendingIds, toggle } = useWatchlist();
  const [detail, setDetail] = useState<{ id: string; movie: CatalogueMovie | null; error: boolean }>({
    id: "",
    movie: null,
    error: false,
  });
  const [retry, setRetry] = useState(0);
  const [relatedRead, setRelatedRead] = useState<{ id: string; movies: CatalogueMovie[] }>({ id: "", movies: [] });
  const [playingFor, setPlayingFor] = useState<number | null>(null);
  const [playingTrailerFor, setPlayingTrailerFor] = useState<number | null>(null);
  const [trailerMuted, setTrailerMuted] = useState(true);
  const [notice, setNotice] = useState<{ id: string; text: string }>({ id: "", text: "" });
  const [synopsisExpanded, setSynopsisExpanded] = useState(false);
  const [sharing, setSharing] = useState(false);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handledAutoplay = useRef<string | null>(null);

  const indexedMovie = useMemo(() => catalogue.find((item) => String(item.id) === id) ?? null, [catalogue, id]);
  const movie = (detail.id === id ? detail.movie : null) ?? indexedMovie;
  useEffect(() => {
    if (movie) onContentReady?.();
  }, [movie, onContentReady]);
  const loading = detail.id !== id && !indexedMovie;
  const upcoming = movie ? isUpcomingMovie(movie) : false;
  const external = movie ? isOfficialExternal(movie) : false;
  const video = useMemo(() => (movie && !upcoming ? resolvePlaybackSource(movie.videoUrl) : null), [movie, upcoming]);
  const trailerSource = useMemo(
    () => (movie?.trailerUrl ? resolvePlaybackSource(movie.trailerUrl) : null),
    [movie]
  );
  const inWatchlist = movie ? savedIds.has(movie.id) : false;

  /**
   * Start the playback-plan request when the viewer shows intent to play, so the
   * server has already inspected the provider page by the time the player
   * mounts. Cheap: the plan is cached per title and shared with the overlay.
   */
  const warmPlayback = useCallback(() => {
    if (!movie || upcoming || !movie.videoUrl) return;
    if (!needsServerResolution(movie.videoUrl)) return;
    prefetchPlaybackPlan(movie.id);
  }, [movie, upcoming]);



  const notify = useCallback(
    (text: string) => {
      if (noticeTimer.current) clearTimeout(noticeTimer.current);
      setNotice({ id, text });
      noticeTimer.current = setTimeout(() => setNotice({ id, text: "" }), 3200);
    },
    [id]
  );

  useEffect(
    () => () => {
      if (noticeTimer.current) clearTimeout(noticeTimer.current);
    },
    []
  );

  const resumeSnapshot = useSyncExternalStore(
    subscribeResumeChanges,
    () => {
      try {
        return window.localStorage.getItem(`cinemax:playback:${id}`) ?? "";
      } catch {
        return "";
      }
    },
    () => ""
  );
  const resumeAt = useMemo(() => {
    try {
      if (!resumeSnapshot) return 0;
      const saved = JSON.parse(resumeSnapshot) as { currentTime?: number };
      return typeof saved.currentTime === "number" && saved.currentTime > 15 ? Math.floor(saved.currentTime) : 0;
    } catch {
      return 0;
    }
  }, [resumeSnapshot]);

  useEffect(() => {
    // The catalogue feed already carries this title's full public record, so a
    // detail view opened from it does not need a second identical request. Only
    // a title missing from the feed (a direct link, a deep link) is fetched.
    if (indexedMovie || catalogueLoading) return;
    const controller = new AbortController();
    fetch(`/api/movies/${id}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) {
          if (!controller.signal.aborted) setDetail({ id, movie: null, error: response.status !== 404 });
          return;
        }
        const data = await response.json();
        if (!controller.signal.aborted) setDetail({ id, movie: data?.id ? (data as CatalogueMovie) : null, error: !data?.id });
      })
      .catch(() => {
        if (!controller.signal.aborted) setDetail({ id, movie: null, error: true });
      });
    return () => controller.abort();
  }, [id, retry, indexedMovie, catalogueLoading]);

  useEffect(() => {
    if (!autoplay) {
      handledAutoplay.current = null;
      return;
    }
    if (!movie || !video || upcoming || handledAutoplay.current === id) return;
    handledAutoplay.current = id;
    warmPlayback();
    setPlayingFor(movie.id);
  }, [autoplay, id, movie, upcoming, video, warmPlayback]);

  useEffect(() => {
    // The first *content* collection token: platform tags are availability
    // metadata, not a related-content collection.
    const collection = catalogueTokens(movie?.category).map((token) => token.toLowerCase().replace(/\s+/g, "-"))[0];
    if (!movie || !collection) return;
    const controller = new AbortController();
    fetch(`/api/movies?category=${encodeURIComponent(collection)}&limit=12`, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : []))
      .then((items: CatalogueMovie[]) => {
        if (!controller.signal.aborted) setRelatedRead({ id, movies: Array.isArray(items) ? items : [] });
      })
      .catch(() => {
        if (!controller.signal.aborted) setRelatedRead({ id, movies: [] });
      });
    return () => controller.abort();
  }, [id, movie]);

  useEffect(() => {
    if (!autoplay || !movie || handledAutoplay.current === id) return;
    if (video || detail.id !== id) return;
    handledAutoplay.current = id;
    const timer = window.setTimeout(() => notify("Streaming isn’t available for this title yet."), 0);
    return () => window.clearTimeout(timer);
  }, [autoplay, detail.id, id, movie, notify, video]);

  const closePlayer = useCallback(() => {
    setPlayingFor(null);
    setPlayingTrailerFor(null);
  }, []);

  const related = useMemo(() => {
    if (!movie) return [];
    const collection =
      catalogueTokens(movie.category).map((token) => token.toLowerCase().replace(/\s+/g, "-"))[0] || tokens(movie.genre)[0];
    const indexed = catalogue.filter((item) => item.id !== movie.id && matchesCollection(item, collection));
    return [...indexed, ...(relatedRead.id === id ? relatedRead.movies.filter((item) => item.id !== movie.id) : [])]
      .filter((item, index, all) => all.findIndex((m) => m.id === item.id) === index)
      .slice(0, 10);
  }, [catalogue, movie, relatedRead, id]);

  const relatedLoading =
    !!movie && catalogueTokens(movie.category).length > 0 && relatedRead.id !== id && related.length === 0;

  /**
   * Sharing from the title screen.
   *
   * The button and its placement are unchanged; what it sends is now the whole
   * title rather than a bare link: name, type, year, genre, the generated card
   * image, and the trailer when the record points at a real video file. Inside
   * the Android app the same call goes to the native share sheet through the
   * bridge; in a browser it uses the Web Share API and falls back to copying the
   * link. See src/lib/share.ts for the rules and the fallbacks.
   */
  const shareMovie = async () => {
    if (!movie || sharing) return;
    setSharing(true);
    let outcome: ShareOutcome = "failed";
    try {
      outcome = await shareTitle({
        id: movie.id,
        title: movie.title,
        year: movie.year,
        genre: movie.genre,
        type: movie.type,
        description: movie.description,
        posterUrl: movie.posterUrl,
        trailerUrl: movie.trailerUrl,
      });
    } finally {
      setSharing(false);
    }
    if (outcome === "copied") notify("Link copied");
    else if (outcome === "unavailable") notify("This browser couldn’t share the link.");
    else if (outcome === "failed") notify("Sharing didn’t open. Please try again.");
  };

  if (loading) return <LoadingState />;
  if (!movie)
    return (
      <main className="movie-detail-page" id="main-content" tabIndex={-1}>
        <EmptyState
          title={detail.error ? "This title couldn’t be loaded" : "Title not found"}
          description={detail.error ? "Please try again in a moment." : "It may have been removed from the library."}
          icon="film"
        >
          {detail.error ? (
            <CinematicButton onClick={() => setRetry((count) => count + 1)} icon={<Icon name="refresh" />}>
              Try again
            </CinematicButton>
          ) : (
            <CinematicLink href="/" icon={<Icon name="arrow-left" />}>
              Back to Home
            </CinematicLink>
          )}
        </EmptyState>
      </main>
    );

  const genres = (movie.genre ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  const availability = platformsForMovie(movie);

  const information = [
    movie.year && { label: "Year", value: String(movie.year) },
    movie.releaseDate && { label: "Release Date", value: movie.releaseDate },
    movie.duration && { label: "Runtime", value: movie.duration },
    movie.type && { label: "Format", value: movie.type },
    movie.language && { label: "Language", value: movie.language },
    movie.licenseInfo && { label: "License", value: movie.licenseInfo },
    movie.sourceAttribution && { label: "Source", value: movie.sourceAttribution },
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <main className="movie-detail-page" id="main-content" tabIndex={-1}>
      {playingFor === movie.id && video && <PlaybackOverlay movie={movie} onClose={closePlayer} />}
      {playingTrailerFor === movie.id && trailerSource && (
        <PlaybackOverlay
          movie={{ ...movie, title: `${movie.title} — Official Trailer`, videoUrl: movie.trailerUrl ?? null }}
          resolution={trailerSource}
          onClose={closePlayer}
        />
      )}
      <section className="detail-backdrop" aria-label={`${movie.title} details`}>
        <DetailTrailerBackdrop
          key={`${movie.id}:${movie.trailerUrl ?? ""}`}
          movie={movie}
          active={playingFor === null && playingTrailerFor === null}
          muted={trailerMuted}
          onToggleMute={() => setTrailerMuted((prev) => !prev)}
        />
        <div className="detail-topbar">
          <Link className="page-back" href="/">
            <Icon name="arrow-left" />
            Home
          </Link>
        </div>
        <div className="detail-hero-copy">
          <div className="detail-format-row">
            {movie.type && <span className="detail-format">{movie.type}</span>}
            {upcoming ? (
              <span className="detail-status-badge is-upcoming">
                Coming Soon{movie.releaseDate ? ` · ${movie.releaseDate}` : ""}
              </span>
            ) : external ? (
              <span className="detail-status-badge is-external">Official External Service</span>
            ) : (
              <span className="detail-status-badge is-verified">Verified Playable</span>
            )}
          </div>
          <h1 className={`detail-title ${movie.title.length > 32 ? "detail-title-long" : ""}`}>{movie.title}</h1>
          <div className="detail-meta">
            {movie.year && <span>{movie.year}</span>}
            {movie.duration && <span>{movie.duration}</span>}
            {genres.slice(0, 2).map((genre) => (
              <span key={genre}>{genre}</span>
            ))}
            {movie.rating && (
              <span className="detail-meta-rating">
                <Icon name="star" filled />
                {movie.rating}
              </span>
            )}
          </div>
          {movie.description && <p className="detail-hero-description">{movie.description}</p>}
          <div className="detail-actions">
            {upcoming ? (
              <>
                <CinematicButton disabled icon={<Icon name="sparkles" />}>
                  Coming Soon{movie.releaseDate ? ` · ${movie.releaseDate}` : ""}
                </CinematicButton>
                {trailerSource && (
                  <CinematicButton
                    variant="secondary"
                    onClick={() => {
                      requestHandsetImmersiveFullscreen();
                      setPlayingTrailerFor(movie.id);
                    }}
                    icon={<Icon name="play" filled />}
                  >
                    Watch Official Trailer
                  </CinematicButton>
                )}
              </>
            ) : external ? (
              <CinematicButton
                onClick={() => {
                  if (!video || playingFor === movie.id) return;
                  requestHandsetImmersiveFullscreen();
                  setPlayingFor(movie.id);
                }}
                onPointerEnter={warmPlayback}
                onFocus={warmPlayback}
                onTouchStart={warmPlayback}
                disabled={!video}
                icon={<Icon name="external" />}
              >
                Watch on Official Service
              </CinematicButton>
            ) : (
              <CinematicButton
                onClick={() => {
                  if (!video || playingFor === movie.id) return;
                  requestHandsetImmersiveFullscreen();
                  setPlayingFor(movie.id);
                }}
                onPointerEnter={warmPlayback}
                onFocus={warmPlayback}
                onTouchStart={warmPlayback}
                disabled={!video}
                icon={<Icon name="play" filled />}
              >
                {video ? (resumeAt > 0 ? `Resume watching · ${formatClock(resumeAt)}` : "Watch Now") : "Coming soon"}
              </CinematicButton>
            )}
            <CinematicButton
              variant="secondary"
              onClick={() => void toggle(movie.id)}
              disabled={pendingIds.has(movie.id)}
              aria-pressed={inWatchlist}
              aria-label={inWatchlist ? "Remove from watchlist" : "Add to watchlist"}
              icon={<Icon name={inWatchlist ? "check" : "plus"} />}
            >
              {inWatchlist ? "Saved" : "Watchlist"}
            </CinematicButton>
            {movie.trailerUrl && (
              <button
                className="icon-button detail-trailer-mute"
                type="button"
                aria-label={trailerMuted ? "Unmute trailer" : "Mute trailer"}
                title={trailerMuted ? "Unmute trailer" : "Mute trailer"}
                onClick={() => setTrailerMuted((prev) => !prev)}
              >
                <Icon name={trailerMuted ? "volume-x" : "volume-2"} />
              </button>
            )}
            <button
              className="icon-button detail-share"
              type="button"
              aria-label="Share this title"
              onClick={() => void shareMovie()}
              disabled={sharing}
            >
              <Icon name="share" />
            </button>
          </div>
          <div className="detail-notice" role="status">
            {notice.id === id ? notice.text : ""}
          </div>
        </div>
      </section>
      <div className="detail-content">
        {information.length > 0 && (
          <dl className="detail-info-grid">
            {information.map((item) => (
              <div className="detail-info-tile" key={item.label}>
                <dt className="detail-info-label">{item.label}</dt>
                <dd className="detail-info-value">{item.value}</dd>
              </div>
            ))}
          </dl>
        )}
        {availability.length > 0 && (
          <div className="detail-availability" aria-label="Available on">
            <span className="detail-availability-label">Available on</span>
            <div className="detail-availability-logos">
              {availability.map((id) => (
                <span className="detail-availability-item" key={id}>
                  <PlatformLogo id={id} />
                </span>
              ))}
            </div>
          </div>
        )}
        <div className="detail-about">
          <div>
            {movie.description && (
              <section className="detail-section">
                <h2 className="detail-section-title">Synopsis</h2>
                <p className={`detail-synopsis${!synopsisExpanded && movie.description.length > 320 ? " is-clamped" : ""}`}>
                  {movie.description}
                </p>
                {movie.description.length > 320 && (
                  <button
                    className="detail-read-more"
                    type="button"
                    aria-expanded={synopsisExpanded}
                    onClick={() => setSynopsisExpanded((value) => !value)}
                  >
                    {synopsisExpanded ? "Show less" : "Read more"}
                  </button>
                )}
              </section>
            )}
            {genres.length > 0 && (
              <div className="detail-chip-row">
                {genres.map((genre) => (
                  <Link
                    href={`/category/${encodeURIComponent(genre.toLowerCase().replace(/\s+/g, "-"))}`}
                    className="detail-chip"
                    key={genre}
                  >
                    {genre}
                  </Link>
                ))}
              </div>
            )}
          </div>
          {(movie.director || movie.cast) && (
            <dl className="detail-credits">
              {movie.director && (
                <div>
                  <dt className="detail-info-label">Director</dt>
                  <dd>{movie.director}</dd>
                </div>
              )}
              {movie.cast && (
                <div>
                  <dt className="detail-info-label">Cast</dt>
                  <dd>{movie.cast}</dd>
                </div>
              )}
            </dl>
          )}
        </div>
      </div>
      <div className="detail-related">
        {relatedLoading ? (
          <RelatedSkeleton />
        ) : related.length > 0 ? (
          <MovieRow
            title={movie.type?.toLowerCase() === "series" ? "Episodes & related titles" : "More like this"}
            category=""
            movies={related}
          />
        ) : null}
      </div>
    </main>
  );
}

export default function MoviePage(props: { params: Promise<{ id: string }>; onContentReady?: () => void }) {
  return (
    <Suspense fallback={<LoadingState />}>
      <MovieDetails {...props} />
    </Suspense>
  );
}
