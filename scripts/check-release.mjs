import assert from "node:assert/strict";
import { createHash } from "node:crypto";
const base = process.argv[2] || "https://cinemaxtv.space";
async function check(path, status = 200) {
  const res = await fetch(new URL(path, base), { redirect: "manual" });
  console.log(path, res.status, res.headers.get("content-type"));
  assert.equal(res.status, status);
  return res;
}
const worker = await check("/sw.js");
assert.match(worker.headers.get("content-type"), /javascript/);
assert.equal(
  worker.headers.get("service-worker-allowed"),
  "/verification-only/",
);
assert.equal(
  createHash("sha256")
    .update(Buffer.from(await worker.arrayBuffer()))
    .digest("hex"),
  "0d37cdd64c0c29a758633ccf3de85e44171336164cf818c5f318656c228bef35",
);
assert.match(
  await (await check("/cinemax-worker.js")).text(),
  /offlineFallback/,
);
assert.ok(
  (await (await check("/robots.txt")).text()).includes(
    "https://cinemaxtv.space/sitemap.xml",
  ),
);
assert.match(
  (await check("/gate-keeper/dashboard", 401)).headers.get("x-robots-tag"),
  /noindex/,
);
await check("/api/sponsor?stats", 401);
await check("/api/movies?includeUnavailable=true", 401);
await check("/maps/pages.xml");
await check("/maps/invalid.xml", 404);
if (!process.argv.includes("--no-db"))
  assert.match(await (await check("/sitemap.xml")).text(), /<sitemapindex/);
