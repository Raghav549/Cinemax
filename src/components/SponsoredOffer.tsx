"use client";
import { useEffect, useState } from "react";

export default function SponsoredOffer() {
  const [visible, show] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      const response = await fetch("/api/sponsor", {
        signal: controller.signal,
      });
      if (!response.ok) return;
      const { enabled, device, cap, cooldown } = await response.json();
      const screen = matchMedia("(max-width: 767px)").matches
        ? "mobile"
        : "desktop";
      if (
        !enabled ||
        (device !== "all" && device !== screen) ||
        controller.signal.aborted
      )
        return;
      const count = Number(sessionStorage.getItem("offer.views"));
      const last = Number(sessionStorage.getItem("offer.last"));
      if (
        sessionStorage.getItem("offer.dismissed") ||
        count >= cap ||
        Date.now() - last < cooldown * 60000
      )
        return;
      sessionStorage.setItem("offer.views", String(count + 1));
      sessionStorage.setItem("offer.last", String(Date.now()));
      show(true);
    }
    void load().catch(() => {});
    return () => controller.abort();
  }, []);
  function dismiss() {
    show(false);
    sessionStorage.setItem("offer.dismissed", "1");
  }
  if (!visible) return null;
  return (
    <aside
      aria-label="Sponsored"
      onKeyDown={(e) => {
        if (e.key === "Escape") dismiss();
      }}
      style={{
        position: "fixed",
        bottom: "calc(90px + env(safe-area-inset-bottom))",
        right: 16,
        zIndex: 40,
        background: "#18121f",
        border: "1px solid #594364",
        borderRadius: 18,
        padding: 16,
        maxWidth: "calc(100vw - 32px)",
        boxShadow: "0 12px 48px #0009",
      }}
    >
      <button
        aria-label="Dismiss sponsored offer"
        onClick={dismiss}
        style={{
          float: "right",
          width: 44,
          height: 44,
          color: "white",
          fontSize: 24,
        }}
      >
        ×
      </button>
      <strong style={{ color: "#efbaff" }}>Sponsored</strong>
      <p style={{ fontSize: 13, margin: "4px 48px 14px 0" }}>
        External site · Opens in a new tab
      </p>
      <a
        style={{
          display: "block",
          textAlign: "center",
          padding: 12,
          borderRadius: 12,
          background: "#8524ae",
          color: "white",
        }}
        href="https://uplcm.com/4/12508332"
        target="_blank"
        rel="sponsored noopener noreferrer"
        onClick={(e) => {
          if (!e.isTrusted) {
            e.preventDefault();
            return;
          }
          show(false);
          navigator.sendBeacon?.("/api/sponsor");
        }}
      >
        View sponsored offer ↗
      </a>
    </aside>
  );
}
