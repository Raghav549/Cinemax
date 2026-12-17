import { NextResponse } from "next/server";
import { getPublicAdConfig } from "@/lib/ads";

export const dynamic = "force-dynamic";

/** Public, cacheable ad configuration for the sponsored popup. */
export async function GET() {
  const config = await getPublicAdConfig();
  return NextResponse.json(config, {
    headers: { "Cache-Control": "public, max-age=300, s-maxage=300" },
  });
}
