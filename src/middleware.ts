import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

/**
 * Edge middleware responsibilities:
 *
 *  1. Canonical host enforcement — every production request that does not
 *     arrive on https://cinemaxtv.space is permanently redirected (308) to
 *     the canonical host. Local development, Vercel preview deployments and
 *     the Arena preview host are exempt so they keep working.
 *  2. Private administration — /gate-keeper/dashboard (and any future
 *     /gate-keeper/* page except the login page itself) requires a valid
 *     admin session cookie. Unauthenticated requests are redirected to the
 *     login page and carry X-Robots-Tag: noindex… so the private surface is
 *     never indexed. The login page itself also carries those directives.
 *  3. The Monetag verification file (/sw.js), robots.txt, sitemaps and all
 *     static assets are never intercepted, redirected or rewritten.
 */

const CANONICAL_HOST = "cinemaxtv.space";
const ADMIN_COOKIE = "admin_token";

function isExemptHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "[::1]" ||
    host.endsWith(".vercel.app") ||
    host.endsWith(".e2b.app") ||
    host.endsWith(".local")
  );
}

async function hasValidAdminSession(req: NextRequest): Promise<boolean> {
  const token = req.cookies.get(ADMIN_COOKIE)?.value;
  if (!token) return false;
  const secret = new TextEncoder().encode(process.env.JWT_SECRET || "fallback-secret-key");
  try {
    await jwtVerify(token, secret);
    return true;
  } catch {
    return false;
  }
}

function withPrivateHeaders(res: NextResponse): NextResponse {
  res.headers.set(
    "X-Robots-Tag",
    "noindex, nofollow, noarchive, nosnippet, noimageindex"
  );
  res.headers.set("Cache-Control", "no-store");
  return res;
}

export async function middleware(req: NextRequest) {
  const { pathname, hostname, protocol } = req.nextUrl;

  // 1. Canonical host enforcement (production only).
  if (
    process.env.NODE_ENV === "production" &&
    protocol === "https:" &&
    hostname.toLowerCase() !== CANONICAL_HOST &&
    !isExemptHost(hostname)
  ) {
    const url = req.nextUrl.clone();
    url.protocol = "https:";
    url.hostname = CANONICAL_HOST;
    url.port = "";
    return NextResponse.redirect(url, 308);
  }

  // 2. Private administration surface.
  if (pathname === "/gate-keeper" || pathname.startsWith("/gate-keeper/")) {
    // The login page itself is reachable without a session (it is the only
    // public entry point to the private surface, and it is noindexed).
    if (pathname === "/gate-keeper") {
      return withPrivateHeaders(NextResponse.next());
    }
    if (!(await hasValidAdminSession(req))) {
      const loginUrl = req.nextUrl.clone();
      loginUrl.pathname = "/gate-keeper";
      loginUrl.search = "";
      return withPrivateHeaders(NextResponse.redirect(loginUrl, 307));
    }
    return withPrivateHeaders(NextResponse.next());
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Run on everything except Next.js internals and static public assets.
    // /sw.js, /robots.txt and /sitemap.xml are matched by the negative
    // lookahead only insofar as they are not static files; the middleware
    // explicitly never redirects them (see the canonical-host guard, which
    // only applies to non-canonical production hosts, and the admin guard,
    // which only applies to /gate-keeper).
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico|woff2?|ttf|txt|xml|json|js|css|map|apk)$).*)",
  ],
};
