import { NextRequest, NextResponse } from "next/server";
import { withDb } from "@/db/with-db";
import { adEvents } from "@/db/schema";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const ALLOWED_EVENTS = new Set(["impression", "click", "close", "dismiss"]);

/**
 * Records genuine advertisement interactions only. The popup calls this
 * endpoint from real user gestures (impression after render, click on the
 * sponsored button, close on the close button). Rate-limited per IP.
 */
export async function POST(req: NextRequest) {
  const ip = clientIp(req);
  if (!rateLimit(`ad-event:${ip}`, 60, 60_000)) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const event = typeof body.event === "string" ? body.event : "";
  if (!ALLOWED_EVENTS.has(event)) {
    return NextResponse.json({ error: "Unknown event" }, { status: 400 });
  }
  const placement = typeof body.placement === "string" ? body.placement.slice(0, 64) : "popup";
  const sessionId = typeof body.sessionId === "string" ? body.sessionId.slice(0, 200) : "";
  const userAgent = req.headers.get("user-agent")?.slice(0, 500) ?? "";

  try {
    await withDb((db) =>
      db.insert(adEvents).values({ event, placement, sessionId, userAgent })
    );
  } catch {
    // Analytics must never break the visitor experience.
  }
  return NextResponse.json({ ok: true });
}
