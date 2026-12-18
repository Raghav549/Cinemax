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
  createHash("sha256").update(Buffer.from(await worker.clone().arrayBuffer())).digest("hex"),
  "5eee37356cf9818e2c46dda70a308efd82b501c8ffcb144fb47796e23772ec63",
);
const workerHead = await fetch(new URL("/sw.js", base), { method: "HEAD", redirect: "manual" });
assert.equal(workerHead.status, 200, "Monetag service worker must support anonymous HEAD");
assert.equal(
  worker.headers.get("service-worker-allowed"),
  "/verification-only/",
);
assert.equal(
  createHash("sha256")
    .update(Buffer.from(await worker.arrayBuffer()))
    .digest("hex"),
  "5eee37356cf9818e2c46dda70a308efd82b501c8ffcb144fb47796e23772ec63",
);
assert.match(
  await (await check("/cinemax-worker.js")).text(),
  /offlineFallback/,
);
const robotsText = await (await check("/robots.txt")).text();
assert.ok(robotsText.includes("https://cinemaxtv.space/sitemap.xml"));
assert.doesNotMatch(robotsText, /^Disallow:\s*\/(?:category|ai-tools|ai-models|news|articles|tools|rankings)/im);
assert.doesNotMatch(robotsText, /^Disallow:\s*\/api\/(?:movies|slides|categories)/im);
assert.match(robotsText, /^Disallow:\s*\/api\/admin\//im);
const homeHtml = await (await check("/")).text();
assert.match(homeHtml, /<link rel="canonical" href="https:\/\/cinemaxtv\.space\/?"/i);
assert.match(homeHtml, /<h1\b[^>]*>[\s\S]*?Discover entertainment[\s\S]*?<\/h1>/i);
const pagesSitemap = await (await check("/sitemaps/pages.xml")).text();
assert.match(pagesSitemap, /<loc>https:\/\/cinemaxtv\.space\/?<\/loc>/);
const searchHtml = await (await check("/search")).text();
assert.match(searchHtml, /name="robots"[^>]*noindex/i);
assert.doesNotMatch(searchHtml, /<link rel="canonical" href="https:\/\/cinemaxtv\.space\/?"/i);
const watchlistHtml = await (await check("/watchlist")).text();
assert.match(watchlistHtml, /name="robots"[^>]*noindex/i);
assert.doesNotMatch(watchlistHtml, /<link rel="canonical" href="https:\/\/cinemaxtv\.space\/?"/i);
assert.match(
  (await check("/gate-keeper/dashboard", 401)).headers.get("x-robots-tag"),
  /noindex/,
);
await check("/api/sponsor?stats", 401);
await check("/api/movies?includeUnavailable=true", 401);
await check("/maps/pages.xml");
await check("/maps/invalid.xml", 404);
if (!process.argv.includes("--no-db")) {
  assert.match(await (await check("/sitemap.xml")).text(), /<sitemapindex/);
} else {
  const sitemapFailure = await check("/sitemap.xml", 503);
  assert.equal(sitemapFailure.headers.get("retry-after"), "300");
  assert.match(await sitemapFailure.text(), /temporarily unavailable/i);
}
