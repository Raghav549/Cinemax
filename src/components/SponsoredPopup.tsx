"use client";

import { type MouseEvent, useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { PublicAdConfig } from "@/lib/ads";

const SESSION_KEY = "cinemax:ad:session";
const LAST_SHOWN_KEY = "cinemax:ad:last-shown";

type SessionState = { shown: number; clicked: number };

function readSession(): SessionState {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SessionState>;
      return { shown: Number(parsed.shown) || 0, clicked: Number(parsed.clicked) || 0 };
    }
  } catch {
    // Private browsing / storage unavailable: treat as a fresh session.
  }
  return { shown: 0, clicked: 0 };
}

function writeSession(state: SessionState) {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(state));
  } catch {
    // Storage unavailable: frequency capping degrades to per-page-load.
  }
}

function readLastShown(): number {
  try {
    return Number(localStorage.getItem(LAST_SHOWN_KEY)) || 0;
  } catch {
    return 0;
  }
}

function writeLastShown() {
  try {
    localStorage.setItem(LAST_SHOWN_KEY, String(Date.now()));
  } catch {
    // Ignore.
  }
}

function isMobileDevice(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(max-width: 768px)").matches;
}

/** Sensitive, personal or task-critical routes never receive ad UI or tracking. */
function isAdRestrictedPath(pathname: string): boolean {
  return /^\/(?:gate-keeper|api|watchlist|movie|account|auth|login|signup|register|checkout|payment|consent)(?:\/|$)/i.test(pathname);
}

async function recordEvent(event: string, sessionId: string) {
  try {
    await fetch("/api/ads/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event, placement: "popup", sessionId }),
      keepalive: true,
    });
  } catch {
    // Analytics is best-effort.
  }
}

/**
 * Lightweight, clearly labelled sponsored popup for the Monetag Direct Link.
 *
 * Behaviour contract:
 *  - shown at most `maxPerSession` times per browser session, with a
 *    `cooldownMinutes` gap between shows (enforced across sessions);
 *  - only on the device classes the admin enabled (mobile / desktop);
 *  - never intercepts navigation, playback, download or any other click —
 *    the only outbound action is the explicit sponsored button, which opens
 *    the original direct link in a new tab with rel="sponsored nofollow";
 *  - accessible: role="dialog", labelled, Escape closes, focus is managed,
 *    and it never traps focus or blocks the video player (bottom corner,
 *    dismissible, and hidden while a video is playing fullscreen);
 *  - no hidden requests, no forced redirects, no artificial clicks.
 */
export default function SponsoredPopup() {
  const pathname = usePathname();
  const [config, setConfig] = useState<PublicAdConfig | null>(null);
  const [visible, setVisible] = useState(false);
  const [sessionId] = useState(() => {
    try {
      let id = sessionStorage.getItem("cinemax:ad:sid");
      if (!id) {
        id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
        sessionStorage.setItem("cinemax:ad:sid", id);
      }
      return id;
    } catch {
      return "unknown";
    }
  });
  const closeRef = useRef<HTMLButtonElement>(null);
  const timerRef = useRef<number | null>(null);

  // Load the public ad configuration once, but never on the private admin surface.
  useEffect(() => {
    if (isAdRestrictedPath(pathname)) return;
    let cancelled = false;
    fetch("/api/ads/config", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data) setConfig(data as PublicAdConfig);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  // Decide whether the popup may appear, then schedule it.
  useEffect(() => {
    if (isAdRestrictedPath(pathname)) return;
    if (!config || !config.enabled) return;
    if (isMobileDevice() ? !config.showOnMobile : !config.showOnDesktop) return;

    const session = readSession();
    if (session.shown >= config.maxPerSession) return;

    const cooldownMs = Math.max(0, config.cooldownMinutes) * 60_000;
    if (Date.now() - readLastShown() < cooldownMs) return;

    // Never show while a video is playing fullscreen.
    const delay = Math.max(0, config.delaySeconds) * 1000;
    timerRef.current = window.setTimeout(() => {
      if (document.fullscreenElement) return;
      setVisible(true);
      writeSession({ ...session, shown: session.shown + 1 });
      writeLastShown();
      void recordEvent("impression", sessionId);
    }, delay);

    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [config, sessionId, pathname]);

  useEffect(() => {
    const hideDuringFullscreen = () => {
      if (document.fullscreenElement) setVisible(false);
    };
    document.addEventListener("fullscreenchange", hideDuringFullscreen);
    return () => document.removeEventListener("fullscreenchange", hideDuringFullscreen);
  }, []);

  const close = useCallback(
    (event: "close" | "dismiss") => {
      setVisible(false);
      void recordEvent(event, sessionId);
    },
    [sessionId]
  );

  const onClick = useCallback((event: MouseEvent<HTMLAnchorElement>) => {
    if (!event.isTrusted) {
      event.preventDefault();
      return;
    }
    const session = readSession();
    writeSession({ ...session, clicked: session.clicked + 1 });
    void recordEvent("click", sessionId);
    // Preserve the dashboard's existing reported-click count. The anchor
    // itself remains the only outbound action and is never redirected.
    void fetch("/api/sponsor", { method: "POST", keepalive: true }).catch(() => undefined);
    setVisible(false);
  }, [sessionId]);

  // Escape closes; focus moves to the close button when the popup opens.
  useEffect(() => {
    if (!visible) return;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close("dismiss");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [visible, close]);

  if (isAdRestrictedPath(pathname) || !visible || !config) return null;

  return (
    <div
      className="sponsored-popup"
      role="dialog"
      aria-modal="false"
      aria-label="Sponsored message"
      data-testid="sponsored-popup"
    >
      <div className="sponsored-popup-head">
        <span className="sponsored-popup-badge">Sponsored</span>
        <button
          ref={closeRef}
          type="button"
          className="sponsored-popup-close"
          aria-label="Close sponsored message"
          onClick={() => close("close")}
        >
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false">
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <p className="sponsored-popup-message">{config.popupMessage}</p>
      <a
        className="sponsored-popup-cta"
        href={config.directLinkUrl}
        target="_blank"
        rel="sponsored nofollow noopener noreferrer"
        onClick={onClick}
      >
        {config.popupCtaLabel}
      </a>
    </div>
  );
}
