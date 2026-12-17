import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "./lib/auth";

export const config = {
  matcher: ["/gate-keeper/dashboard/:path*", "/api/:path*"],
};
const attempts = new Map<string, number[]>();
export async function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname;
  if (!["GET", "HEAD"].includes(req.method)) {
    const origin = req.headers.get("origin");
    if (
      origin &&
      origin !== `https://${req.headers.get("host")}` &&
      origin !== req.nextUrl.origin
    )
      return new NextResponse(null, { status: 403 });
  }
  if (path === "/api/admin/login" && req.method === "POST") {
    // Instance-local guard; enforce a shared limit at the deployment firewall too.
    const key = process.env.VERCEL
      ? req.headers.get("x-vercel-forwarded-for") || "unknown"
      : "local";
    const now = Date.now();
    const recent = (attempts.get(key) || []).filter((t) => now - t < 60000);
    if (recent.length >= 10) return new NextResponse(null, { status: 429 });
    if (attempts.size >= 5000) attempts.delete(attempts.keys().next().value!);
    attempts.set(key, [...recent, now]);
  }
  if (
    path.startsWith("/gate-keeper/") ||
    path === "/api/seed" ||
    path === "/api/health"
  ) {
    if (!(await verifyToken(req.cookies.get("admin_token")?.value || "")))
      return new NextResponse("Unauthorized", { status: 401 });
  }
  return NextResponse.next();
}
