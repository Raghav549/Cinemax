import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "./lib/auth";

const CANONICAL_HOST = "cinemaxtv.space";
const ADMIN_COOKIE = "admin_token";
const loginAttempts = new Map<string, number[]>();

export const config = {
  matcher: [
    // Keep verification/service-worker files, sitemaps and other static assets
    // outside the proxy path. In particular, /sw.js must be served verbatim.
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico|woff2?|ttf|txt|xml|json|js|css|map|apk)$).*)",
  ],
};

function isExemptHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "0.0.0.0" ||
    host === "[::1]" ||
    host.endsWith(".vercel.app") ||
    host.endsWith(".e2b.app") ||
    host.endsWith(".local")
  );
}

function withPrivateHeaders(response: NextResponse): NextResponse {
  response.headers.set(
    "X-Robots-Tag",
    "noindex, nofollow, noarchive, nosnippet, noimageindex",
  );
  response.headers.set("Cache-Control", "no-store");
  return response;
}

function loginRateLimited(req: NextRequest): boolean {
  // This is a small instance-local brake; the login handler also enforces its
  // stricter per-IP 5-attempt / 10-minute limit.
  const key = process.env.VERCEL
    ? req.headers.get("x-vercel-forwarded-for") || "unknown"
    : "local";
  const now = Date.now();
  const recent = (loginAttempts.get(key) || []).filter((at) => now - at < 60_000);
  if (recent.length >= 10) return true;
  if (loginAttempts.size >= 5000) {
    const oldest = loginAttempts.keys().next().value;
    if (oldest) loginAttempts.delete(oldest);
  }
  loginAttempts.set(key, [...recent, now]);
  return false;
}

export async function proxy(req: NextRequest) {
  const { pathname, hostname, protocol } = req.nextUrl;

  // All production page requests use the canonical HTTPS origin. Static files
  // (including /sw.js) are deliberately excluded from this proxy matcher.
  if (
    process.env.NODE_ENV === "production" &&
    !isExemptHost(hostname) &&
    (hostname.toLowerCase() !== CANONICAL_HOST || protocol !== "https:")
  ) {
    const canonicalUrl = req.nextUrl.clone();
    canonicalUrl.protocol = "https:";
    canonicalUrl.hostname = CANONICAL_HOST;
    canonicalUrl.port = "";
    return NextResponse.redirect(canonicalUrl, 308);
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    const origin = req.headers.get("origin");
    if (origin && origin !== req.nextUrl.origin) {
      return new NextResponse(null, { status: 403 });
    }
  }

  if (pathname === "/api/admin/login" && req.method === "POST" && loginRateLimited(req)) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please try again later." },
      { status: 429, headers: { "Retry-After": "60" } },
    );
  }

  // The login form is public, but its page and all dashboard routes carry
  // noindex and no-store response headers.
  if (pathname === "/gate-keeper") {
    return withPrivateHeaders(NextResponse.next());
  }

  if (pathname.startsWith("/gate-keeper/")) {
    const token = req.cookies.get(ADMIN_COOKIE)?.value || "";
    if (!(await verifyToken(token))) {
      return withPrivateHeaders(new NextResponse("Unauthorized", { status: 401 }));
    }
    return withPrivateHeaders(NextResponse.next());
  }

  // These legacy operational endpoints are private; other admin API handlers
  // keep their own route-level role checks.
  if (pathname === "/api/seed" || pathname === "/api/health") {
    const token = req.cookies.get(ADMIN_COOKIE)?.value || "";
    if (!(await verifyToken(token))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  return NextResponse.next();
}
