import { NextRequest } from "next/server";
import { getPool } from "@/db";
import { isAdmin, unauthorized } from "@/lib/api";

export async function GET(req: NextRequest) {
  const stats = req.nextUrl.searchParams.has("stats");
  if (stats && !(await isAdmin(req))) return unauthorized();
  try {
    const { rows } = await getPool().query(
      "select enabled,device,cap,cooldown,clicks from sponsor_settings where id=1",
    );
    if (!stats) delete rows[0].clicks;
    return Response.json(rows[0], {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch {
    return new Response(null, { status: 503 });
  }
}
export async function PUT(req: NextRequest) {
  if (!(await isAdmin(req))) return unauthorized();
  const { enabled, device, cap, cooldown } =
    (await req.json().catch(() => null)) ?? {};
  if (
    typeof enabled !== "boolean" ||
    !["all", "mobile", "desktop"].includes(device) ||
    ![1, 2].includes(cap) ||
    !Number.isInteger(cooldown) ||
    cooldown < 1 ||
    cooldown > 1440
  )
    return new Response(null, { status: 400 });
  await getPool().query(
    "update sponsor_settings set enabled=$1,device=$2,cap=$3,cooldown=$4 where id=1",
    [enabled, device, cap, cooldown],
  );
  return new Response(null, { status: 204 });
}
export async function POST(req: NextRequest) {
  if (req.headers.get("sec-fetch-site") !== "same-origin")
    return new Response(null, { status: 403 });
  await getPool().query(
    "update sponsor_settings set clicks=clicks+1 where id=1 and enabled",
  );
  return new Response(null, { status: 204 });
}
