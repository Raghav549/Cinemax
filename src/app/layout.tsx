import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import localFont from "next/font/local";
import "./globals.css";
import SplashScreen from "@/components/SplashScreen";
import AppChrome from "@/components/AppChrome";
import AppPromo from "@/components/AppPromo";
import SponsoredPopup from "@/components/SponsoredPopup";
import { jsonLdScript, organizationJsonLd, websiteJsonLd } from "@/lib/seo";

const manrope = localFont({ src: "./fonts/manrope.woff2", display: "swap", variable: "--font-manrope", weight: "200 800" });
const outfit = localFont({ src: "./fonts/outfit.woff2", display: "swap", variable: "--font-outfit", weight: "100 900" });

const siteUrl = "https://cinemaxtv.space";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION, other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : {} },
  title: {
    default: "CineMax — Movies, Series, Anime, AI & Online Tools",
    template: "%s · CineMax",
  },
  description: "Discover movies, series and anime, explore AI tools and models, read entertainment and technology news, and use practical browser-based utilities on CineMax.",
  openGraph: {
    type: "website",
    siteName: "CineMax",
    title: "CineMax — Movies, Series, Anime, AI & Online Tools",
    description: "Explore entertainment, technology and useful browser-based tools on CineMax.",
    images: [{ url: "/cinemax-hero.jpg", width: 1200, height: 630, alt: "CineMax entertainment and discovery" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "CineMax — Movies, Series, Anime, AI & Online Tools",
    description: "Explore entertainment, technology and useful browser-based tools on CineMax.",
    images: ["/cinemax-hero.jpg"],
  },
  manifest: "/manifest.json",
  icons: [
    { rel: "icon", url: "/brand/cinemax-symbol.svg", type: "image/svg+xml" },
    { rel: "icon", url: "/icon-192.png" },
    { rel: "apple-touch-icon", url: "/icon-192.png" },
  ],
};

export const viewport: Viewport = {
  themeColor: "#050507",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en" suppressHydrationWarning>
    <body className={`${manrope.variable} ${outfit.variable}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(organizationJsonLd()) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(websiteJsonLd()) }} />
      <script dangerouslySetInnerHTML={{ __html: `try { if (sessionStorage.getItem('cinemax:prism-intro:v1') === '1') document.documentElement.dataset.cinemaxIntro = 'seen'; } catch {}` }} />
      <SplashScreen />
      <AppChrome>{children}</AppChrome>
      <AppPromo />
      <SponsoredPopup />
      <script dangerouslySetInnerHTML={{ __html: `
        if ('serviceWorker' in navigator) {
          window.addEventListener('load', () => { navigator.serviceWorker.register('/cinemax-worker.js').catch(() => {}); });
        }
      ` }} />
    </body>
  </html>;
}
